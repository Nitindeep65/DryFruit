// Loaded into the test server before the site. Calls to Razorpay, Google and Neon, and messages to browsers,
// go to tests/fakes/services.mjs. Any other outside call stops with an error.
// The build runs without this, because it downloads the site's font.
/* eslint-disable @typescript-eslint/no-require-imports */
const http = require("node:http");
const https = require("node:https");
const { urlToHttpOptions } = require("node:url");

const services = new URL(process.env.TEST_SERVICES_URL);

const isLocal = (host) => host === "127.0.0.1" || host === "localhost";
const realRequest = http.request;

/** Accepts (url, options, callback) and (options, callback), as Node does. */
function readArguments([first, second, third]) {
  const isUrl = typeof first === "string" || first instanceof URL;
  return {
    options: isUrl ? { ...(typeof second === "object" ? second : {}), ...urlToHttpOptions(new URL(first)) } : first,
    callback: typeof second === "function" ? second : third,
  };
}

http.request = (...args) => {
  const { options } = readArguments(args);
  const host = options.hostname || options.host || "localhost";
  if (!isLocal(host)) throw new Error(`The test blocked a call to ${host}`);
  return realRequest(...args);
};

https.request = (...args) => {
  const { options, callback } = readArguments(args);
  const host = options.hostname || options.host;
  if (host !== "api.razorpay.com") throw new Error(`The test blocked a call to ${host}`);
  const local = { protocol: "http:", hostname: services.hostname, host: services.hostname, port: services.port };
  return realRequest({ ...options, ...local, agent: undefined, agents: undefined }, callback);
};

for (const library of [http, https]) {
  library.get = (...args) => {
    const request = library.request(...args);
    request.end();
    return request;
  };
}

const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(input?.url ?? input);
  if (url.href.includes("securetoken@system")) return realFetch(new URL("/jwks", services), init);
  if (url.hostname.endsWith("neon.tech")) return realFetch(new URL("/sql", services), init);
  if (url.hostname === "fcm.googleapis.com") return realFetch(new URL(`/push${url.pathname}`, services), init);
  if (isLocal(url.hostname)) return realFetch(input, init);
  throw new Error(`The test blocked a call to ${url.hostname}`);
};

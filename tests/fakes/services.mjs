// Stand-ins for the outside services the site talks to: Razorpay, Google's sign-in keys and Neon.
import { randomBytes } from "node:crypto";
import http from "node:http";
import { SignJWT, exportJWK, generateKeyPair } from "jose";

const newId = (prefix) => prefix + randomBytes(7).toString("hex");

/** `pool` is the local test database, or null when only file storage is tested. */
export async function startServices(port, pool) {
  const google = await generateKeyPair("RS256");
  const forger = await generateKeyPair("RS256");
  const jwk = { ...(await exportJWK(google.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
  const razorpayOrders = {};
  const payments = {};
  const timesAsked = {};
  const hanging = new Set();
  /** Messages to the owner's devices, as [address, headers, body]. */
  const pushes = [];

  /** Neon's HTTP format, answered by the local database. */
  async function runSql(client, { query, params }, asArrays) {
    const result = await client.query({
      text: query,
      values: params,
      rowMode: "array",
      types: { getTypeParser: () => (value) => value },
    });
    const names = result.fields.map((f) => f.name);
    return {
      command: result.command,
      rowCount: result.rowCount,
      rowAsArray: asArrays,
      fields: result.fields.map((f) => ({ name: f.name, dataTypeID: f.dataTypeID })),
      rows: asArrays ? result.rows : result.rows.map((row) => Object.fromEntries(row.map((v, i) => [names[i], v]))),
    };
  }

  /** Several queries in one request succeed together or not at all, as Neon does it. */
  async function runTogether(queries, asArrays) {
    const client = await pool.connect();
    try {
      await client.query("begin");
      const results = [];
      for (const query of queries) results.push(await runSql(client, query, asArrays));
      await client.query("commit");
      return { results };
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }

  function settle(payment, status) {
    payment.status = status;
    const { order } = razorpayOrders[payment.order_id] ?? {};
    if (order && order.status !== "paid") order.status = status === "captured" ? "paid" : "attempted";
  }

  async function answer(request, path, body) {
    if (path === "/jwks") return [200, { keys: [jwk] }];
    if (path.startsWith("/push/")) {
      pushes.push([path.replace("/push", "https://fcm.googleapis.com"), request.headers, body]);
      return [path.includes("gone") ? 410 : 201, {}];
    }

    if (path === "/sql") {
      try {
        const asked = JSON.parse(body);
        const asArrays = request.headers["neon-array-mode"] === "true";
        return [200, asked.queries ? await runTogether(asked.queries, asArrays) : await runSql(pool, asked, asArrays)];
      } catch (error) {
        return [400, { message: error.message, code: error.code }];
      }
    }

    // Each test site has its own Razorpay key and sees only its own orders.
    const key = Buffer.from(request.headers.authorization?.split(" ")[1] ?? "", "base64").toString().split(":")[0];
    if (path === "/v1/orders" && request.method === "POST") {
      const order = { id: newId("order_"), status: "created", ...JSON.parse(body) };
      razorpayOrders[order.id] = { key, order };
      return [200, order];
    }
    if (path === "/v1/orders") {
      const items = Object.values(razorpayOrders).filter((saved) => saved.key === key).map(({ order }) => order);
      return [200, { entity: "collection", count: items.length, items }];
    }
    const [, askedOrder] = path.match(/^\/v1\/orders\/(\w+)\/payments$/) ?? [];
    if (askedOrder) {
      timesAsked[askedOrder] = (timesAsked[askedOrder] ?? 0) + 1;
      if (hanging.has(askedOrder)) return new Promise(() => {});
      if (razorpayOrders[askedOrder]?.key !== key) return [400, { error: { code: "BAD_REQUEST_ERROR", description: "The id provided does not exist" } }];
      // Razorpay does not say whether it lists payments that still wait for the bank, so tests cover both.
      const items = Object.values(payments).filter((payment) => payment.order_id === askedOrder && !(payment.unlisted && payment.status === "created"));
      return [200, { entity: "collection", count: items.length, items }];
    }

    const [, paymentId, capture] = path.match(/^\/v1\/payments\/(\w+)(\/capture)?$/) ?? [];
    const payment = payments[paymentId];
    if (!payment) return [400, { error: { description: "No such payment" } }];
    if (capture && payment.captureFails) return [500, { error: { description: "Try again later" } }];
    if (capture) settle(payment, "captured");
    return [200, payment];
  }

  const server = http.createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    const [status, json] = await answer(request, new URL(request.url, "http://x").pathname, body).catch((error) => [
      500,
      { message: String(error) },
    ]);
    response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(json));
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));

  return {
    stop: () => server.close(),

    /** A sign-in token as Firebase would issue it. `forged` signs it with someone else's key. */
    token(claims, { forged = false, project = "test-shop", issuedAt, expires = "1h" } = {}) {
      return new SignJWT(claims)
        .setProtectedHeader({ alg: "RS256", kid: "k1" })
        .setSubject("uid1")
        .setIssuedAt(issuedAt)
        .setExpirationTime(expires)
        .setAudience(project)
        .setIssuer(`https://securetoken.google.com/${project}`)
        .sign((forged ? forger : google).privateKey);
    },

    /** Records a payment at the pretend Razorpay. The amount is in paise. */
    pay(orderId, amount, status, extra = {}) {
      const payment = {
        id: newId("pay_"), order_id: orderId, amount, currency: "INR", method: "upi",
        email: "a@example.com", contact: "+910000000000", created_at: Math.floor(Date.now() / 1000), ...extra,
      };
      payments[payment.id] = payment;
      settle(payment, status);
      return payment;
    },

    /** The bank answers later. */
    settle,

    /** As after a change from test to live keys. */
    /** Somebody paid the shop by a link, so only Razorpay knows this order. `sameShop` is an order of the shop. */
    paidByLink(sameShop, amount, notes, buyer) {
      const id = `order_link${Object.keys(razorpayOrders).length}`;
      razorpayOrders[id] = { key: razorpayOrders[sameShop].key, order: { id, amount, currency: "INR", status: "paid", notes } };
      return Object.assign(this.pay(id, amount, "captured"), buyer);
    },
    forget: (orderId) => delete razorpayOrders[orderId],

    /** Razorpay never answers about this order. */
    hang: (orderId) => hanging.add(orderId),

    timesAsked,
    pushes,
  };
}

#!/usr/bin/env node
/**
 * Runs all tests in about a minute:
 *
 *   npm test
 *
 * It builds a copy of the site in the system's temporary folder and tests that
 * copy, so your keys, your database and your orders are never used. Razorpay,
 * Google sign-in and Neon are replaced by the stand-ins in tests/fakes.
 *
 *   1. the price rules, how products and data files are read, and the festival dates
 *   2. the server, once with file storage and once with a database
 *   3. the shop and the admin area in Chrome
 *
 * For a second run at the same time, give it its own folder and ports:
 *
 *   TMPDIR=/some/empty/folder TEST_PORT=4210 npm test
 *
 * Needs Node 22.18 or newer and Google Chrome. The database part needs
 * PostgreSQL ("brew install postgresql@16") and is skipped without it.
 */
import { execFile, spawn } from "node:child_process";
import { constants } from "node:fs";
import { cp, mkdir, open, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import pg from "pg";
import { runBrowserChecks } from "./browser-checks.mjs";
import { startServices } from "./fakes/services.mjs";
import { ADMIN, RAZORPAY_SECRET, WEBHOOK_SECRET } from "./helpers.mjs";
import { runServerChecks } from "./server-checks.mjs";

const run = promisify(execFile);
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const work = path.join(tmpdir(), "valleynuts-test");
const site = path.join(work, "site");
const firstPort = Number(process.env.TEST_PORT || 4110);
const PORTS = { database: firstPort, files: firstPort + 1, services: firstPort + 2, postgres: firstPort + 3 };

// Everything the copy gets to know. Your own settings are left out on purpose.
const { PATH, HOME, TMPDIR } = process.env;
const siteEnv = {
  PATH, HOME, TMPDIR,
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "test-shop",
  NEXT_PUBLIC_RAZORPAY_KEY_ID: "rzp_test_abc",
  RAZORPAY_KEY_ID: "rzp_test_abc",
  RAZORPAY_KEY_SECRET: RAZORPAY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
  ADMIN_EMAIL: ADMIN.email,
  ADMIN_PASSWORD: ADMIN.password,
  TEST_SERVICES_URL: `http://127.0.0.1:${PORTS.services}`,
};
const next = path.join(site, "node_modules/next/dist/bin/next");

const cleanUp = [];
let failed = false;
try {
  await main();
} catch (error) {
  failed = true;
  console.error(`\nStopped: ${error.message}\n${error.stdout?.slice(-3000) ?? error.stack}`);
} finally {
  for (const stop of cleanUp.reverse()) await stop();
}
process.exit(failed ? 1 : 0);

async function main() {
  await claimFolder();
  const small = ["pricing.test.mjs", "data.test.mjs", "festivals.test.mjs", "pin-state.test.mjs", "landing.test.mjs", "admin.test.mjs", "how-much.test.mjs", "weight.test.mjs"].map((name) => path.join(root, "tests", name));
  await run(process.execPath, ["--test", ...small]);
  console.log("ok   price rules, data files, festivals and the admin's figures");

  // Waits for both, so a failed build does not leave the database half started.
  const [build, databaseStart] = await Promise.allSettled([buildCopy(), startDatabase()]);
  for (const { reason } of [build, databaseStart]) if (reason) throw reason;
  const pool = databaseStart.value;
  const services = await startServices(PORTS.services, pool);
  cleanUp.push(services.stop);

  const apiDir = path.join(site, "app/api");
  const files = { name: "server with files", base: `http://127.0.0.1:${PORTS.files}`, services, pool: null, apiDir };
  const database = { name: "server with a database", base: `http://127.0.0.1:${PORTS.database}`, services, pool, apiDir };
  const targets = pool ? [files, database] : [files];
  await Promise.all([
    startSite(PORTS.files),
    pool && startSite(PORTS.database, { DATABASE_URL: "postgresql://test:test@test.neon.tech/shop", RAZORPAY_KEY_ID: "rzp_test_db" }),
  ]);

  const reports = await Promise.all(targets.map(runServerChecks));
  // After the server checks, so the admin has orders to look at.
  reports.push(await runBrowserChecks({ base: `http://localhost:${PORTS.files}`, services }));

  const results = reports.map((report) => report.print());
  failed = results.includes(false);
  if (!pool) console.log("SKIPPED  the server with a database: PostgreSQL is not installed");
}

/** Two runs in one folder would delete each other's files, so the second one stops here. */
async function claimFolder() {
  const claim = path.join(tmpdir(), "valleynuts-test.pid");
  const owner = Number(await readFile(claim, "utf8").catch(() => 0));
  if (owner && isRunning(owner)) throw new Error("Another test run is still going. Wait for it, or see the top of tests/run.mjs.");
  await writeFile(claim, String(process.pid));
  cleanUp.push(() => rm(claim, { force: true }));
}

function isRunning(pid) {
  try {
    process.kill(pid, 0); // only asks, stops nothing
    return true;
  } catch {
    return false;
  }
}

/** Copies the project without its settings, data and git history, then builds it. */
async function buildCopy() {
  const lock = await readFile(path.join(root, "package-lock.json"), "utf8");
  const installed = await readFile(path.join(work, "installed.lock"), "utf8").catch(() => "");
  const modules = path.join(site, "node_modules");
  if (lock !== installed) {
    await rm(work, { recursive: true, force: true });
    await mkdir(site, { recursive: true });
    // On a Mac this shares the disk space with the original.
    const [command, args] = process.platform === "darwin" ? ["cp", ["-cR"]] : ["cp", ["-R"]];
    await run(command, [...args, path.join(root, "node_modules"), modules]);
    await writeFile(path.join(work, "installed.lock"), lock);
  }

  const skip = /^(node_modules|\.next|\.git|\.claude|data|\.env.*)$/;
  for (const name of await readdir(site)) if (!["node_modules", ".next"].includes(name)) await rm(path.join(site, name), { recursive: true });
  for (const name of await readdir(root)) {
    if (!skip.test(name)) await cp(path.join(root, name), path.join(site, name), { recursive: true, mode: constants.COPYFILE_FICLONE });
  }
  await cp(path.join(root, "tests/fakes/auth-context.tsx"), path.join(site, "lib/auth-context.tsx"));
  // The build fills pages from the shop's data. Point it at an empty folder.
  await run(process.execPath, [next, "build"], { cwd: site, env: { ...siteEnv, FILE_STORE_DIR: await emptyFolder("build-data") }, maxBuffer: 1 << 26 });
  console.log("ok   the site builds");
}

async function emptyFolder(name) {
  const folder = path.join(work, name);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  return folder;
}

/** Starts a new, empty PostgreSQL. Returns null when it is not installed. */
async function startDatabase() {
  const installed = await run("pg_ctl", ["--version"]).catch(() => null);
  if (!installed) return null;

  await mkdir(work, { recursive: true });
  const folder = path.join(tmpdir(), "valleynuts-test-db");
  await run("pg_ctl", ["-D", folder, "-m", "immediate", "stop"]).catch(() => {}); // left over from a stopped run
  await rm(folder, { recursive: true, force: true });
  await run("initdb", ["-D", folder, "-U", "test", "-A", "trust", "-E", "UTF8", "--no-sync"]);
  // Listens on this computer only, and keeps nothing safe because nothing is worth keeping.
  const options = `-p ${PORTS.postgres} -h 127.0.0.1 -c unix_socket_directories='' -c fsync=off`;
  await run("pg_ctl", ["-D", folder, "-o", options, "-l", path.join(folder, "log"), "-w", "start"]);
  cleanUp.push(() => run("pg_ctl", ["-D", folder, "-m", "immediate", "stop"]));

  const connection = { host: "127.0.0.1", port: PORTS.postgres, user: "test" };
  const setup = new pg.Client({ ...connection, database: "postgres" });
  await setup.connect();
  await setup.query("create database shop");
  await setup.end();

  const pool = new pg.Pool({ ...connection, database: "shop", max: 5 });
  cleanUp.push(() => pool.end());
  for (const file of ["schema.sql", "migrations/add-recommendations-tables.sql"]) {
    await pool.query(await readFile(path.join(root, file), "utf8"));
  }
  return pool;
}

/**
 * Next.js saves refreshed pages in .next, and would show the pages of one server
 * on the other. So each server gets its own .next, and links to all the rest.
 */
async function siteFolder(port) {
  const folder = await emptyFolder(`site-${port}`);
  for (const name of await readdir(site)) {
    if (name !== ".next") await symlink(path.join(site, name), path.join(folder, name));
  }
  await cp(path.join(site, ".next"), path.join(folder, ".next"), { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE });
  return folder;
}

/** Starts the built copy with an empty store and waits until it answers. */
async function startSite(port, extra = {}) {
  const base = `http://127.0.0.1:${port}`;
  const inUse = await fetch(base).then(() => true, () => false);
  if (inUse) throw new Error(`Port ${port} is already in use. Is another test running?`);

  const store = await emptyFolder(`store-${port}`);
  const folder = await siteFolder(port);
  const log = await open(path.join(work, `site-${port}.log`), "w");
  const server = spawn(process.execPath, [next, "start", "-H", "127.0.0.1", "-p", port], {
    cwd: folder,
    env: { ...siteEnv, ...extra, FILE_STORE_DIR: store, NODE_OPTIONS: `--require "${path.join(root, "tests/fakes/network.cjs")}"` },
    stdio: ["ignore", log.fd, log.fd],
  });
  cleanUp.push(async () => {
    server.kill();
    await log.close();
  });
  for (let i = 0; i < 80; i++) {
    if (await fetch(`${base}/robots.txt`).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`The site did not start. See ${work}/site-${port}.log`);
}

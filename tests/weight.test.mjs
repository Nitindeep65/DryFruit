// What every visitor has to load. One import in the wrong place is enough to make every page heavy again.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.dirname(import.meta.dirname);
const code = ["app", "components", "lib"].flatMap((folder) =>
  readdirSync(path.join(root, folder), { recursive: true }).filter((name) => /\.tsx?$/.test(name)).map((name) => path.join(folder, name))
);

test("Google's sign-in code is loaded only when it is needed", () => {
  const own = ["lib/firebase.ts", "lib/firebase-app.ts", "lib/firebase-analytics.ts"];
  const direct = code.filter((file) => !own.includes(file)).filter((file) =>
    /^import (?!type\b)[^;]*? from "(firebase\/[\w-]+|@\/lib\/firebase(-app|-analytics)?)"/m.test(readFileSync(path.join(root, file), "utf8"))
  );
  assert.deepEqual(direct, [], "use import() or `import type`, see lib/auth-context.tsx");
});

test("the icon that every first visit loads is small", () => {
  const [, icon] = /icon: \{ url: "([^"]+)"/.exec(readFileSync(path.join(root, "app/layout.tsx"), "utf8"));
  assert.ok(statSync(path.join(root, "public", icon)).size < 15_000);
});

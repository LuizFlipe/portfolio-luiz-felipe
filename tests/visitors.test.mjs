import assert from "node:assert/strict";
import test from "node:test";
import { observePortfolioVisits } from "../src/lib/analytics.ts";

test("visitor tracking requires consent, a visible production page and storage", async () => {
  const data = new Map();
  const requests = [];
  const location = { hostname: "portfolio-luiz-felipe-rust.vercel.app", search: "" };
  globalThis.window = Object.assign(new EventTarget(), { location, isSecureContext: true });
  globalThis.document = Object.assign(new EventTarget(), { visibilityState: "hidden" });
  globalThis.localStorage = {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: k => data.delete(k),
  };
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith("/rpc/record_portfolio_visit"));
    assert.equal(options.referrerPolicy, "no-referrer");
    requests.push(JSON.parse(options.body));
    return { ok: true };
  };

  observePortfolioVisits(false);
  assert.equal(data.size, 0);
  const stop = observePortfolioVisits(true);
  assert.equal(requests.length, 0);
  document.visibilityState = "visible";
  document.dispatchEvent(new Event("visibilitychange"));
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(requests.length, 1);
  assert.deepEqual(Object.keys(requests[0]), ["browser_id"]);
  assert.match(requests[0].browser_id, /^[a-f0-9-]{36}$/);
  stop();
  observePortfolioVisits(true)();
  assert.deepEqual(requests[0], requests[1]);

  location.search = "?ignorar_visitas=1";
  observePortfolioVisits(true);
  location.search = "";
  observePortfolioVisits(true);
  assert.equal(requests.length, 2);
  location.search = "?ignorar_visitas=0";
  observePortfolioVisits(true)();
  assert.equal(requests.length, 3);
  observePortfolioVisits(false);
  assert.equal(data.size, 0);
  location.search = "";
  location.hostname = "portfolio-preview.vercel.app";
  observePortfolioVisits(true);
  assert.equal(requests.length, 3);
  location.hostname = "portfolio-luiz-felipe-rust.vercel.app";
  localStorage.getItem = () => { throw new Error("storage disabled"); };
  observePortfolioVisits(true);
  assert.equal(requests.length, 3);
});

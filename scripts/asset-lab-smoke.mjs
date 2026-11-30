import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage({ viewport: { width: 560, height: 420 } });
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.goto(new URL("?asset=lantern", process.env.ASSET_LAB_URL ?? "http://127.0.0.1:48179").href);
  await page.waitForFunction(() => window.assetLab);
  const result = await page.evaluate(() => {
    const api = window.assetLab;
    const initial = api.snapshot();
    api.step(30);
    const first = api.capture();
    api.select("clay");
    const clay = api.capture();
    api.select("lantern", 1);
    api.step(30);
    const blue = api.capture();
    api.select("lantern");
    const repeated = api.step(30);
    return { initial, count: api.list().length, repeated, same: first === api.capture(),
      distinct: blue !== first && clay !== first, bytes: first.length };
  });
  assert.equal(result.initial.id, "lantern");
  assert.equal(result.count, 2);
  assert.equal(result.repeated.tick, 30);
  assert.ok(result.same && result.distinct && result.bytes > 1000);
  await page.getByRole("button", { name: "前进一帧" }).click();
  assert.equal(await page.evaluate(() => window.assetLab.snapshot().tick), 31);
  assert.deepEqual(errors, []);
  console.log("Asset lab: URL selection, material variants, fixed frame, capture and replay passed");
} finally {
  await browser.close();
}

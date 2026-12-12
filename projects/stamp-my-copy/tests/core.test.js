import test from "node:test";
import assert from "node:assert/strict";
import { buildStamp, fitSize, moveRect, rectFromPoints, resizeRect, tilePositions } from "../core.js";

const size = { width: 1000, height: 600 };

test("stamp needs a recipient and joins the parts", () => {
  assert.equal(buildStamp({ purpose: "إيجار" }), "");
  assert.equal(buildStamp({ recipient: " شركة  النور ", purpose: "إيجار", date: "2026-12-13" }), "نسخة لـ شركة النور فقط - إيجار - 2026-12-13");
});
test("stamp strips direction overrides and limits length", () => {
  assert.ok(!buildStamp({ recipient: "a‮b" }).includes("‮"));
  assert.ok(buildStamp({ recipient: "x".repeat(500) }).length < 80);
});
test("large images are scaled and small ones are not", () => {
  assert.deepEqual(fitSize(4000, 3000), { width: 2000, height: 1500 });
  assert.deepEqual(fitSize(800, 500), { width: 800, height: 500 });
});
test("boxes work in any drag direction, round outwards and stay inside", () => {
  assert.deepEqual(rectFromPoints({ x: 50.6, y: 80.2 }, { x: 10.4, y: 20.9 }, size), { x: 10, y: 20, w: 41, h: 61 });
  assert.deepEqual(rectFromPoints({ x: -50, y: -50 }, { x: 5000, y: 5000 }, size), { x: 0, y: 0, w: 1000, h: 600 });
});
test("keyboard move and resize cannot leave the image", () => {
  const rect = { x: 990, y: 590, w: 10, h: 10 };
  assert.deepEqual(moveRect(rect, 50, 50, size), rect);
  assert.deepEqual(resizeRect(rect, -50, 50, size), { x: 990, y: 590, w: 8, h: 10 });
});
test("stamps reach every corner of the rotated image", () => {
  const points = tilePositions(size, 300, 80);
  const reach = Math.hypot(1000, 600) / 2;
  assert.ok(Math.min(...points.map(p => p.x)) <= -reach && Math.max(...points.map(p => p.x)) >= reach - 190);
  assert.ok(Math.min(...points.map(p => p.y)) <= -reach && Math.max(...points.map(p => p.y)) >= reach - 80);
});

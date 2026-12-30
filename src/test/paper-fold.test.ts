import { describe, expect, it } from "vitest";
import {
  EDGE_VERTICES,
  foldSheet,
  SHEET,
  TRIANGLE_VERTICES,
} from "@/components/offscript/paper-fold";

function measure(open: number) {
  const triangles = new Float32Array(TRIANGLE_VERTICES * 3);
  foldSheet(open, triangles, new Float32Array(EDGE_VERTICES * 3));
  const axis = (offset: number) => triangles.filter((_, i) => i % 3 === offset);
  let area = 0;
  for (let i = 0; i < triangles.length; i += 9) {
    const [ax = 0, ay = 0, , bx = 0, by = 0, , cx = 0, cy = 0] = triangles.slice(i, i + 9);
    area += ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
  }
  return { x: axis(0), z: axis(2), area };
}

describe("the paper guide", () => {
  it("opens into one complete, flat letter with its written side facing the reader", () => {
    const { z, area } = measure(1);
    expect(Math.max(...z.map(Math.abs))).toBeLessThan(1e-6);
    expect(area).toBeCloseTo(SHEET.width * SHEET.height, 4);
  });

  it("starts as a plane, narrower than the letter and with raised wings", () => {
    const { x, z } = measure(0);
    expect(Math.max(...x) - Math.min(...x)).toBeLessThan(SHEET.width * 0.9);
    expect(Math.max(...z)).toBeGreaterThan(0.2);
  });
});

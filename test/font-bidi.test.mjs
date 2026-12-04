import assert from "node:assert/strict";
import test from "node:test";
import { orderBidiChars, textWidth } from "../src/core/font.js";
import { spell } from "../src/fx/ui/_lib.js";

for (const [input, expected] of [
  ["مرحبا 3.14", "3.14 ابحرم"], ["مرحبا 10:30", "10:30 ابحرم"],
  ["مرحبا v2.0", "v2.0 ابحرم"], ["مرحبا 1-2", "1-2 ابحرم"],
  ["مرحبا a/b", "a/b ابحرم"], ["don't مرحبا", "ابحرم don't"],
  ["نقاط +50", "+50 طاقن"], ["نقاط ١٢٫٥٪", "١٢٫٥٪ طاقن"],
  ["نقاط $1,200.50", "$1,200.50 طاقن"], ["مرحبا v2.0!", "!v2.0 ابحرم"],
  ["السَّلَام عليكم", "مكيلع مالسلا"], ["C++ 10:30!", "C++ 10:30!"],
]) {
  test(`visual glyph order: ${input}`, () => {
    assert.deepEqual(orderBidiChars(input), [...expected]);
    for (const font of ["mini", "big"]) {
      const { letters, w } = spell(input, font);
      assert.deepEqual(letters.map((l) => l.ch), [...expected]);
      assert.equal(w, textWidth(input, font));
    }
  });
}

test("animation indices follow reading order without moving the laid-out glyphs", () => {
  const { letters } = spell("بَّب 12");
  assert.deepEqual(letters.map((l) => l.logicalIndex), [3, 4, 2, 1, 0]);
  const reading = letters.filter((l) => l.g).sort((a, b) => a.logicalIndex - b.logicalIndex);
  assert.deepEqual(reading.map((l) => l.ch), [..."بب12"]);
  assert.ok(reading[0].x > reading[1].x);
  assert.ok(reading[2].x < reading[3].x);
});

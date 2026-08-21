import { expect, it } from "vitest";
import { textFillGradientSchema, type TextStyle } from "@/renderer/schema/template-schema";
import { getTextEffectInsets } from "./effect-bounds";
import { fitText } from "./fit-text";

const effectStyle: TextStyle = {
  fontFamily: "Impact",
  fontStyle: "bold",
  maxFontSize: 60,
  minFontSize: 20,
  maxLines: 1,
  align: "left",
  verticalAlign: "middle",
  lineHeight: 1,
  letterSpacing: 0,
  fill: "#fff",
  stroke: "#000",
  strokeWidth: 4,
  uppercase: true,
  shadows: [
    { color: "#000", blur: 0, offsetX: 4, offsetY: 5, opacity: 0.8 },
    { color: "#000", blur: 5, offsetX: 2, offsetY: 5, opacity: 0.4 },
  ],
  extrusion: { color: "#090909", offsetX: 6, offsetY: 8, steps: 3, opacity: 0.8 },
  highlight: { color: "#fff", opacity: 0.12, heightRatio: 0.2 },
};

const measure = (text: string, size: number) => text.length * size * 0.5;

it("calcula insets para stroke, múltiplas sombras e extrusão", () => {
  expect(getTextEffectInsets(effectStyle)).toEqual({ top: 5, right: 8, bottom: 10, left: 5 });
});

it("mantém efeitos completos dentro do box durante o fitting", () => {
  const result = fitText({
    runs: [{ text: "TESTE", fill: "#fff" }],
    box: { x: 0, y: 0, width: 250, height: 70 },
    style: effectStyle,
    measure,
  });

  expect(result.fits).toBe(true);
  expect(result.fontSize).toBeLessThan(effectStyle.maxFontSize);
  expect(result.lines[0].runs[0].x).toBeGreaterThanOrEqual(result.effectInsets.left);
  expect(result.lines[0].width + result.effectInsets.left + result.effectInsets.right).toBeLessThanOrEqual(250);
  expect(result.yOffset - result.effectInsets.top).toBeGreaterThanOrEqual(0);
  expect(result.yOffset + result.fontSize + result.effectInsets.bottom).toBeLessThanOrEqual(70);
});

it("valida o pareamento de cores e stops do gradiente", () => {
  expect(() => textFillGradientSchema.parse({
    direction: "vertical",
    colors: ["#fff", "#ccc", "#999"],
    stops: [0, 1],
  })).toThrow();
});

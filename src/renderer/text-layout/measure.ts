import type { MeasureText } from "./types";

let context: CanvasRenderingContext2D | null = null;

export function canvasFontStyle(style: Parameters<MeasureText>[2]) {
  return `${style.fontStyle}${style.fontWeight ? ` ${style.fontWeight}` : ""}`;
}

export function canvasFont(style: Parameters<MeasureText>[2], fontSize: number) {
  return `${canvasFontStyle(style)} ${fontSize}px ${style.fontFamily}`;
}

export const canvasMeasureText: MeasureText = (text, fontSize, style) => {
  if (typeof document === "undefined") return text.length * fontSize * 0.58;
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * fontSize * 0.58;

  context.font = canvasFont(style, fontSize);
  const baseWidth = context.measureText(text).width;
  // Konva contabiliza letterSpacing para cada glifo. Espelhar essa regra evita
  // que a largura medida seja alguns pixels menor e o último caractere quebre.
  return baseWidth + Math.max(0, text.length) * style.letterSpacing;
};

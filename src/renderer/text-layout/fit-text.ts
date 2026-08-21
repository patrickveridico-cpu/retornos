import type { LayoutLine, LayoutTextOptions, PositionedRun, TextLayoutResult, TextRun } from "./types";
import { getTextEffectInsets } from "./effect-bounds";

interface Token extends TextRun {
  text: string;
}

function tokenize(runs: TextRun[]): Token[] {
  return runs.flatMap((run) =>
    run.text.trim().split(/\s+/).filter(Boolean).map((text) => ({ ...run, text })),
  );
}

function measureTokens(
  tokens: Token[],
  fontSize: number,
  options: LayoutTextOptions,
): { width: number; runs: PositionedRun[] } {
  const spaceWidth = options.measure(" ", fontSize, options.style);
  let cursor = 0;
  const runs = tokens.map((token, index) => {
    const width = options.measure(token.text, fontSize, options.style);
    const positioned = { ...token, x: cursor, width };
    cursor += width + (index < tokens.length - 1 ? spaceWidth : 0);
    return positioned;
  });
  return { width: cursor, runs };
}

function verticalOffset(totalHeight: number, boxHeight: number, align: "top" | "middle" | "bottom") {
  if (align === "bottom") return boxHeight - totalHeight;
  if (align === "middle") return (boxHeight - totalHeight) / 2;
  return 0;
}

function tryLayout(
  tokens: Token[],
  fontSize: number,
  breaks: number[],
  options: LayoutTextOptions,
): TextLayoutResult | null {
  const slices = breaks.length === 0
    ? [tokens]
    : [tokens.slice(0, breaks[0]), tokens.slice(breaks[0])];
  const measured = slices.map((line) => measureTokens(line, fontSize, options));
  const effectInsets = getTextEffectInsets(options.style);
  const lineHeightPx = fontSize * options.style.lineHeight;
  const totalHeight = measured.length * lineHeightPx + effectInsets.top + effectInsets.bottom;
  const fits = measured.every((line) => line.width + effectInsets.left + effectInsets.right <= options.box.width) && totalHeight <= options.box.height;
  if (!fits) return null;

  const lines: LayoutLine[] = measured.map((line) => {
    const alignmentOffset = options.style.align === "center"
      ? (options.box.width - line.width + effectInsets.left - effectInsets.right) / 2
      : options.style.align === "right"
        ? options.box.width - line.width - effectInsets.right
        : effectInsets.left;
    return {
      width: line.width,
      runs: line.runs.map((run) => ({ ...run, x: run.x + alignmentOffset })),
    };
  });
  return {
    fontSize,
    lines,
    totalHeight,
    yOffset: verticalOffset(totalHeight, options.box.height, options.style.verticalAlign) + effectInsets.top,
    fits: true,
    effectInsets,
  };
}

function twoLineBreaks(tokens: Token[]): number[] {
  const slashIndex = tokens.findIndex((token) => token.text === "/");
  return Array.from({ length: tokens.length - 1 }, (_, index) => index + 1)
    .filter((position) => position <= (slashIndex < 0 ? tokens.length - 1 : slashIndex))
    .filter((position) => tokens[position]?.text !== "/");
}

function bestWrappedLayout(tokens: Token[], fontSize: number, options: LayoutTextOptions) {
  const candidates = twoLineBreaks(tokens)
    .map((position) => tryLayout(tokens, fontSize, [position], options))
    .filter((candidate): candidate is TextLayoutResult => candidate !== null);

  return candidates.sort((a, b) => {
    const imbalanceA = Math.abs(a.lines[0].width - a.lines[1].width);
    const imbalanceB = Math.abs(b.lines[0].width - b.lines[1].width);
    return imbalanceA - imbalanceB;
  })[0] ?? null;
}

export function fitText(options: LayoutTextOptions): TextLayoutResult {
  const tokens = tokenize(options.runs);
  const max = Math.floor(options.style.maxFontSize);
  const min = Math.ceil(options.style.minFontSize);
  let bestSingle: TextLayoutResult | null = null;
  let bestWrapped: TextLayoutResult | null = null;

  for (let fontSize = max; fontSize >= min; fontSize -= 1) {
    if (!bestSingle) bestSingle = tryLayout(tokens, fontSize, [], options);
    if (!bestWrapped && options.style.maxLines > 1) {
      bestWrapped = bestWrappedLayout(tokens, fontSize, options);
    }
    if (bestSingle && bestWrapped) break;
  }

  if (bestSingle && bestSingle.fontSize >= max * 0.78) return bestSingle;
  if (bestWrapped && (!bestSingle || bestWrapped.fontSize >= bestSingle.fontSize * 1.12)) return bestWrapped;
  if (bestSingle) return bestSingle;
  if (bestWrapped) return bestWrapped;

  return { fontSize: min, lines: [], totalHeight: 0, yOffset: 0, fits: false, effectInsets: getTextEffectInsets(options.style) };
}

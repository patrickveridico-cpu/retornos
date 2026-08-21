import type { TemplateBox, TextFillGradient, TextStyle } from "@/renderer/schema/template-schema";

export interface TextRun {
  text: string;
  fill: string;
  fillGradient?: TextFillGradient;
}

export interface PositionedRun extends TextRun {
  x: number;
  width: number;
}

export interface LayoutLine {
  width: number;
  runs: PositionedRun[];
}

export interface TextLayoutResult {
  fontSize: number;
  lines: LayoutLine[];
  totalHeight: number;
  yOffset: number;
  fits: boolean;
  effectInsets: TextEffectInsets;
}

export interface TextEffectInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type MeasureText = (text: string, fontSize: number, style: TextStyle) => number;

export interface LayoutTextOptions {
  runs: TextRun[];
  box: TemplateBox;
  style: TextStyle;
  measure: MeasureText;
}

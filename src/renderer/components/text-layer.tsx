"use client";

import { Group, Text } from "react-konva";
import type { TextConfig } from "konva/lib/shapes/Text";
import type { TemplateBox, TextStyle } from "@/renderer/schema/template-schema";
import { canvasFontStyle, canvasMeasureText } from "@/renderer/text-layout/measure";
import { fitText } from "@/renderer/text-layout/fit-text";
import type { PositionedRun, TextRun } from "@/renderer/text-layout/types";

interface TextLayerProps {
  box: TemplateBox;
  style: TextStyle;
  runs: TextRun[];
  opacity?: number;
  rotation?: number;
}

interface StyledRunProps {
  run: PositionedRun;
  y: number;
  fontSize: number;
  lineHeight: number;
  style: TextStyle;
  nodeKey: string;
}

function baseTextProps(run: PositionedRun, y: number, fontSize: number, style: TextStyle): TextConfig {
  return {
    x: run.x,
    y,
    text: run.text,
    fontFamily: style.fontFamily,
    fontStyle: canvasFontStyle(style),
    fontVariant: "normal",
    fontSize,
    letterSpacing: style.letterSpacing,
    lineHeight: style.lineHeight,
    listening: false,
    perfectDrawEnabled: false,
    wrap: "none",
  };
}

function gradientProps(run: PositionedRun, style: TextStyle, lineHeight: number) {
  const gradient = run.fillGradient ?? style.fillGradient;
  if (!gradient) return { fill: run.fill };
  const vertical = gradient.direction === "vertical";
  return {
    fill: run.fill,
    fillPriority: "linear-gradient" as const,
    fillLinearGradientStartPoint: { x: 0, y: 0 },
    fillLinearGradientEndPoint: { x: vertical ? 0 : run.width, y: vertical ? lineHeight : 0 },
    fillLinearGradientColorStops: gradient.stops.flatMap((stop, index) => [stop, gradient.colors[index]]),
  };
}

function StyledRun({ run, y, fontSize, lineHeight, style, nodeKey }: StyledRunProps) {
  const common = baseTextProps(run, y, fontSize, style);
  const shadows = [...(style.shadow ? [style.shadow] : []), ...(style.shadows ?? [])];
  const extrusionSteps = style.extrusion
    ? Array.from({ length: style.extrusion.steps }, (_, index) => style.extrusion!.steps - index)
    : [];

  return (
    <>
      {extrusionSteps.map((step) => {
        const progress = step / (style.extrusion?.steps ?? 1);
        return (
          <Text
            key={`${nodeKey}-extrusion-${step}`}
            {...common}
            x={run.x + (style.extrusion?.offsetX ?? 0) * progress}
            y={y + (style.extrusion?.offsetY ?? 0) * progress}
            fill={style.extrusion?.color}
            stroke={style.extrusion?.color}
            strokeWidth={style.strokeWidth}
            opacity={style.extrusion?.opacity}
          />
        );
      })}

      {shadows.map((shadow, index) => (
        <Text
          key={`${nodeKey}-shadow-${index}`}
          {...common}
          x={run.x + shadow.offsetX}
          y={y + shadow.offsetY}
          fill={shadow.color}
          opacity={shadow.opacity}
          shadowColor={shadow.color}
          shadowBlur={shadow.blur}
          shadowOpacity={shadow.opacity}
        />
      ))}

      <Text
        {...common}
        {...gradientProps(run, style, lineHeight)}
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
      />

      {style.highlight ? (
        <Group clip={{ x: run.x, y, width: run.width + 2, height: lineHeight * style.highlight.heightRatio }} listening={false}>
          <Text
            {...common}
            fill={style.highlight.color}
            opacity={style.highlight.opacity}
            strokeEnabled={false}
          />
        </Group>
      ) : null}
    </>
  );
}

export function TextLayer({ box, style, runs, opacity = 1, rotation = 0 }: TextLayerProps) {
  const normalizedRuns = runs.map((run) => ({
    ...run,
    text: style.uppercase ? run.text.toLocaleUpperCase("pt-BR") : run.text,
  }));
  const layout = fitText({ runs: normalizedRuns, box, style, measure: canvasMeasureText });
  if (!layout.fits) return null;

  const lineHeight = layout.fontSize * style.lineHeight;
  return (
    <Group x={box.x} y={box.y} opacity={opacity} rotation={rotation} clip={{ x: 0, y: 0, width: box.width, height: box.height }} listening={false}>
      {layout.lines.flatMap((line, lineIndex) =>
        line.runs.map((run, runIndex) => (
          <StyledRun
            key={`${lineIndex}-${runIndex}`}
            nodeKey={`${lineIndex}-${runIndex}`}
            run={run}
            y={layout.yOffset + lineIndex * lineHeight}
            fontSize={layout.fontSize}
            lineHeight={lineHeight}
            style={style}
          />
        )),
      )}
    </Group>
  );
}

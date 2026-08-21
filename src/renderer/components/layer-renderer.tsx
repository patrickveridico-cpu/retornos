"use client";

import { Arc, Arrow, Ellipse, Group, Image as KonvaImage, Line, Rect } from "react-konva";
import type { TemplateLayer } from "@/renderer/schema/template-schema";
import type { ArtworkData } from "@/renderer/types/artwork";
import { formatForecast, formatForecastParts, vacancyLabel } from "@/renderer/types/artwork";
import type { TextRun } from "@/renderer/text-layout/types";
import { getSpecialtyConfig } from "@/renderer/config/companies";
import { TextLayer } from "./text-layer";

interface LayerRendererProps {
  layer: TemplateLayer;
  data: ArtworkData;
  images: Record<string, HTMLImageElement>;
  canvas: { width: number; height: number; backgroundColor?: string };
}

function fitImage(
  image: { width: number; height: number },
  box: { x: number; y: number; width: number; height: number },
  fit: "cover" | "contain",
  positionX = 0.5,
  positionY = 0.5,
) {
  const ratio = fit === "cover"
    ? Math.max(box.width / image.width, box.height / image.height)
    : Math.min(box.width / image.width, box.height / image.height);
  const width = image.width * ratio;
  const height = image.height * ratio;
  return { x: box.x + (box.width - width) * positionX, y: box.y + (box.height - height) * positionY, width, height };
}

function shadowProps(layer: TemplateLayer) {
  return layer.shadow ? {
    shadowColor: layer.shadow.color,
    shadowBlur: layer.shadow.blur,
    shadowOffsetX: layer.shadow.offsetX,
    shadowOffsetY: layer.shadow.offsetY,
    shadowOpacity: layer.shadow.opacity,
  } : {};
}

function resolveText(binding: Extract<TemplateLayer, { type: "text" }>["binding"], data: ArtworkData) {
  switch (binding) {
    case "departure": return formatForecast(data);
    case "vacancyCount": return String(data.vacancies);
    case "vacancyLabel": return vacancyLabel(data.vacancies);
    case "specialty": return `ESPECIALIDADE: ${getSpecialtyConfig(data.companyId, data.specialtyId).label}`;
    case "footer": return "CHAME A RESGATE 116";
    default: return "";
  }
}

function resolveRichText(layer: Extract<TemplateLayer, { type: "richText" }>, data: ArtworkData): TextRun[] {
  const styled = (key: string, text: string): TextRun => ({
    text,
    fill: layer.segmentStyles[key]?.fill ?? layer.style.fill,
    fillGradient: layer.segmentStyles[key]?.fillGradient,
  });

  if (layer.binding === "departure") {
    const parts = formatForecastParts(data);
    return [
      ...(parts.date ? [styled("date", parts.date)] : []),
      styled("connector", parts.connector),
      styled("time", parts.time),
    ];
  }

  const isOrigin = layer.binding === "origin";
  const city = isOrigin ? data.cityOrigin : data.cityDestination;
  const state = isOrigin ? data.stateOrigin : data.stateDestination;
  return [
    styled("city", city || "CIDADE"),
    styled("separator", "/"),
    styled("state", state || "UF"),
  ];
}

export function LayerRenderer({ layer, data, images, canvas }: LayerRendererProps) {
  if (!layer.visible) return null;

  if (layer.type === "background") {
    const image = images[layer.assetKey];
    if (!image) return null;
    const placement = fitImage(image, { x: 0, y: 0, ...canvas }, layer.fit, layer.positionX, layer.positionY);
    return (
      <Group listening={false}>
        <Rect
          x={0}
          y={0}
          width={canvas.width}
          height={canvas.height}
          fill={canvas.backgroundColor ?? "#000000"}
          listening={false}
        />
        <KonvaImage
          image={image}
          {...placement}
          opacity={layer.opacity}
          rotation={layer.rotation}
          {...shadowProps(layer)}
          listening={false}
        />
      </Group>
    );
  }

  if (layer.type === "gradient") {
    const vertical = layer.direction === "vertical";
    return (
      <Rect
        {...layer.box}
        opacity={layer.opacity}
        rotation={layer.rotation}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: vertical ? 0 : layer.box.width, y: vertical ? layer.box.height : 0 }}
        fillLinearGradientColorStops={layer.stops.flatMap((stop, index) => [stop, layer.colors[index]])}
        {...shadowProps(layer)}
        listening={false}
      />
    );
  }

  if (layer.type === "radialGradient") {
    return (
      <Rect
        {...layer.box}
        opacity={layer.opacity}
        rotation={layer.rotation}
        fillRadialGradientStartPoint={layer.center}
        fillRadialGradientStartRadius={layer.startRadius}
        fillRadialGradientEndPoint={layer.center}
        fillRadialGradientEndRadius={layer.endRadius}
        fillRadialGradientColorStops={layer.stops.flatMap((stop, index) => [stop, layer.colors[index]])}
        {...shadowProps(layer)}
        listening={false}
      />
    );
  }

  if (layer.type === "rect") {
    return <Rect {...layer.box} fill={layer.fill} cornerRadius={layer.cornerRadius} stroke={layer.stroke} strokeWidth={layer.strokeWidth} opacity={layer.opacity} rotation={layer.rotation} {...shadowProps(layer)} listening={false} />;
  }

  if (layer.type === "ellipse") {
    return <Ellipse x={layer.x} y={layer.y} radiusX={layer.radiusX} radiusY={layer.radiusY} fill={layer.fill} stroke={layer.stroke} strokeWidth={layer.strokeWidth} opacity={layer.opacity} rotation={layer.rotation} {...shadowProps(layer)} listening={false} />;
  }

  if (layer.type === "polygon") {
    return <Line points={layer.points} closed fill={layer.fill} stroke={layer.stroke} strokeWidth={layer.strokeWidth} opacity={layer.opacity} rotation={layer.rotation} {...shadowProps(layer)} listening={false} />;
  }

  if (layer.type === "line") {
    return <Line points={layer.points} stroke={layer.stroke} strokeWidth={layer.strokeWidth} dash={layer.dash} tension={layer.tension} lineCap={layer.lineCap} lineJoin={layer.lineJoin} opacity={layer.opacity} rotation={layer.rotation} {...shadowProps(layer)} listening={false} />;
  }

  if (layer.type === "arrow") {
    return <Arrow points={layer.points} stroke={layer.stroke} fill={layer.stroke} strokeWidth={layer.strokeWidth} dash={layer.dash} tension={layer.tension} lineCap={layer.lineCap} lineJoin={layer.lineJoin} pointerLength={layer.pointerLength} pointerWidth={layer.pointerWidth} pointerAtBeginning={layer.pointerAtBeginning} opacity={layer.opacity} rotation={layer.rotation} {...shadowProps(layer)} listening={false} />;
  }

  if (layer.type === "arc") {
    return <Arc x={layer.x} y={layer.y} innerRadius={layer.innerRadius} outerRadius={layer.outerRadius} angle={layer.angle} clockwise={layer.clockwise} fill={layer.fill} stroke={layer.stroke} strokeWidth={layer.strokeWidth} opacity={layer.opacity} rotation={layer.rotation} {...shadowProps(layer)} listening={false} />;
  }

  if (layer.type === "image") {
    const image = images[layer.assetKey];
    if (!image) return null;
    const source = layer.crop ?? image;
    const placement = fitImage(source, layer.box, layer.fit, layer.positionX, layer.positionY);
    return (
      <Group clip={layer.box} listening={false}>
        <KonvaImage
          image={image}
          {...placement}
          crop={layer.crop}
          opacity={layer.opacity}
          rotation={layer.rotation}
          {...shadowProps(layer)}
          listening={false}
        />
      </Group>
    );
  }

  if (layer.type === "text") {
    const text = layer.text ?? resolveText(layer.binding, data);
    return <TextLayer box={layer.box} style={layer.style} runs={[{ text, fill: layer.style.fill }]} opacity={layer.opacity} rotation={layer.rotation} />;
  }

  return (
    <TextLayer
      box={layer.box}
      style={layer.style}
      opacity={layer.opacity}
      rotation={layer.rotation}
      runs={resolveRichText(layer, data)}
    />
  );
}

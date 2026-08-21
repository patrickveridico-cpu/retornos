import { z } from "zod";

const boxSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
});

const shadowSchema = z.object({
  color: z.string(),
  blur: z.number().nonnegative(),
  offsetX: z.number(),
  offsetY: z.number(),
  opacity: z.number().min(0).max(1),
});

export const textFillGradientSchema = z.object({
  direction: z.enum(["vertical", "horizontal"]).default("vertical"),
  colors: z.array(z.string()).min(2),
  stops: z.array(z.number().min(0).max(1)).min(2),
}).refine((gradient) => gradient.colors.length === gradient.stops.length, {
  message: "colors e stops devem possuir o mesmo tamanho",
});

const textExtrusionSchema = z.object({
  color: z.string(),
  offsetX: z.number(),
  offsetY: z.number(),
  steps: z.number().int().min(1).max(12),
  opacity: z.number().min(0).max(1).default(1),
});

const textHighlightSchema = z.object({
  color: z.string(),
  opacity: z.number().min(0).max(1),
  heightRatio: z.number().positive().max(1),
});

export const textStyleSchema = z.object({
  fontFamily: z.string().min(1),
  fontStyle: z.string().default("normal"),
  fontWeight: z.number().int().min(100).max(900).optional(),
  maxFontSize: z.number().positive(),
  minFontSize: z.number().positive(),
  maxLines: z.number().int().min(1).max(2),
  align: z.enum(["left", "center", "right"]),
  verticalAlign: z.enum(["top", "middle", "bottom"]).default("middle"),
  lineHeight: z.number().positive(),
  letterSpacing: z.number(),
  fill: z.string(),
  fillGradient: textFillGradientSchema.optional(),
  stroke: z.string().default("transparent"),
  strokeWidth: z.number().nonnegative().default(0),
  uppercase: z.boolean().default(false),
  shadow: shadowSchema.optional(),
  shadows: z.array(shadowSchema).max(4).optional(),
  extrusion: textExtrusionSchema.optional(),
  highlight: textHighlightSchema.optional(),
}).refine((style) => style.minFontSize <= style.maxFontSize, {
  message: "minFontSize deve ser menor ou igual a maxFontSize",
});

const baseLayerSchema = z.object({
  id: z.string().min(1),
  visible: z.boolean().default(true),
  opacity: z.number().min(0).max(1).default(1),
  rotation: z.number().default(0),
  shadow: shadowSchema.optional(),
});

const backgroundLayerSchema = baseLayerSchema.extend({
  type: z.literal("background"),
  assetKey: z.string(),
  fit: z.enum(["cover", "contain"]).default("cover"),
  positionX: z.number().min(0).max(1).default(0.5),
  positionY: z.number().min(0).max(1).default(0.5),
});

const gradientLayerSchema = baseLayerSchema.extend({
  type: z.literal("gradient"),
  box: boxSchema,
  colors: z.array(z.string()).min(2),
  stops: z.array(z.number().min(0).max(1)).min(2),
  direction: z.enum(["vertical", "horizontal"]).default("vertical"),
});

const rectLayerSchema = baseLayerSchema.extend({
  type: z.literal("rect"),
  box: boxSchema,
  fill: z.string(),
  cornerRadius: z.number().nonnegative().default(0),
  stroke: z.string().optional(),
  strokeWidth: z.number().nonnegative().default(0),
});

const radialGradientLayerSchema = baseLayerSchema.extend({
  type: z.literal("radialGradient"),
  box: boxSchema,
  center: z.object({ x: z.number(), y: z.number() }),
  startRadius: z.number().nonnegative().default(0),
  endRadius: z.number().positive(),
  colors: z.array(z.string()).min(2),
  stops: z.array(z.number().min(0).max(1)).min(2),
});

const ellipseLayerSchema = baseLayerSchema.extend({
  type: z.literal("ellipse"),
  x: z.number(),
  y: z.number(),
  radiusX: z.number().positive(),
  radiusY: z.number().positive(),
  fill: z.string(),
  stroke: z.string().optional(),
  strokeWidth: z.number().nonnegative().default(0),
});

const polygonLayerSchema = baseLayerSchema.extend({
  type: z.literal("polygon"),
  points: z.array(z.number()).min(6),
  fill: z.string(),
  stroke: z.string().optional(),
  strokeWidth: z.number().nonnegative().default(0),
});

const lineLayerSchema = baseLayerSchema.extend({
  type: z.literal("line"),
  points: z.array(z.number()).min(4),
  stroke: z.string(),
  strokeWidth: z.number().positive(),
  dash: z.array(z.number().nonnegative()).default([]),
  tension: z.number().min(0).max(1).default(0),
  lineCap: z.enum(["butt", "round", "square"]).default("round"),
  lineJoin: z.enum(["bevel", "round", "miter"]).default("round"),
});

const arrowLayerSchema = lineLayerSchema.omit({ type: true }).extend({
  type: z.literal("arrow"),
  pointerLength: z.number().positive(),
  pointerWidth: z.number().positive(),
  pointerAtBeginning: z.boolean().default(false),
});

const arcLayerSchema = baseLayerSchema.extend({
  type: z.literal("arc"),
  x: z.number(),
  y: z.number(),
  innerRadius: z.number().nonnegative(),
  outerRadius: z.number().positive(),
  angle: z.number().positive().max(360),
  clockwise: z.boolean().default(false),
  fill: z.string(),
  stroke: z.string().optional(),
  strokeWidth: z.number().nonnegative().default(0),
});

const imageLayerSchema = baseLayerSchema.extend({
  type: z.literal("image"),
  assetKey: z.string(),
  box: boxSchema,
  crop: boxSchema.optional(),
  fit: z.enum(["cover", "contain"]).default("contain"),
  positionX: z.number().min(0).max(1).default(0.5),
  positionY: z.number().min(0).max(1).default(0.5),
});

const textLayerSchema = baseLayerSchema.extend({
  type: z.literal("text"),
  box: boxSchema,
  text: z.string().optional(),
  binding: z.enum(["departure", "vacancyCount", "vacancyLabel", "specialty", "footer"]).optional(),
  style: textStyleSchema,
});

const richTextLayerSchema = baseLayerSchema.extend({
  type: z.literal("richText"),
  box: boxSchema,
  binding: z.enum(["origin", "destination", "departure"]),
  style: textStyleSchema,
  segmentStyles: z.record(z.string(), z.object({
    fill: z.string(),
    fillGradient: textFillGradientSchema.optional(),
  })),
});

export const templateLayerSchema = z.discriminatedUnion("type", [
  backgroundLayerSchema,
  gradientLayerSchema,
  radialGradientLayerSchema,
  rectLayerSchema,
  ellipseLayerSchema,
  polygonLayerSchema,
  lineLayerSchema,
  arrowLayerSchema,
  arcLayerSchema,
  imageLayerSchema,
  textLayerSchema,
  richTextLayerSchema,
]);

export const artworkTemplateSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1),
  canvas: z.object({
    width: z.literal(1080),
    height: z.union([z.literal(1920), z.literal(1350)]),
    backgroundColor: z.string(),
    safeArea: boxSchema,
  }),
  layers: z.array(templateLayerSchema),
});

export type ArtworkTemplate = z.infer<typeof artworkTemplateSchema>;
export type TemplateLayer = z.infer<typeof templateLayerSchema>;
export type TextStyle = z.infer<typeof textStyleSchema>;
export type TextFillGradient = z.infer<typeof textFillGradientSchema>;
export type TemplateBox = z.infer<typeof boxSchema>;

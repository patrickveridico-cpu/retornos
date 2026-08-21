import { IMPACTO_DISPLAY_FONT_FAMILY, IMPACTO_DISPLAY_FONT_WEIGHT } from "@/renderer/fonts/impacto-display-font";
import { artworkTemplateSchema } from "@/renderer/schema/template-schema";

const darkText = "#111111";
const goldText = "#d89a00";

const fieldText = {
  fontFamily: IMPACTO_DISPLAY_FONT_FAMILY,
  fontStyle: "normal",
  fontWeight: IMPACTO_DISPLAY_FONT_WEIGHT,
  maxLines: 2,
  align: "center",
  verticalAlign: "middle",
  lineHeight: 0.9,
  letterSpacing: 0,
  fill: darkText,
  stroke: "transparent",
  strokeWidth: 0,
  uppercase: true,
} as const;

export const impacto01Template = artworkTemplateSchema.parse({
  schemaVersion: 1,
  id: "impacto-01",
  name: "Impacto 01",
  canvas: {
    width: 1080,
    height: 1920,
    backgroundColor: "#050505",
    safeArea: { x: 60, y: 140, width: 960, height: 1620 },
  },
  layers: [
    {
      id: "background",
      type: "background",
      assetKey: "background",
      fit: "contain",
      positionX: 0.5,
      positionY: 0.5,
    },
    {
      id: "origin",
      type: "richText",
      binding: "origin",
      box: { x: 200, y: 1204, width: 780, height: 64 },
      rotation: 0,
      style: { ...fieldText, maxFontSize: 82, minFontSize: 34 },
      segmentStyles: {
        city: { fill: darkText },
        separator: { fill: darkText },
        state: { fill: goldText },
      },
    },
    {
      id: "destination",
      type: "richText",
      binding: "destination",
      box: { x: 200, y: 1360, width: 780, height: 64 },
      rotation: 0,
      style: { ...fieldText, maxFontSize: 82, minFontSize: 34 },
      segmentStyles: {
        city: { fill: darkText },
        separator: { fill: darkText },
        state: { fill: goldText },
      },
    },
    {
      id: "forecast",
      type: "richText",
      binding: "departure",
      box: { x: 200, y: 1510, width: 780, height: 64 },
      rotation: 0,
      style: { ...fieldText, maxFontSize: 78, minFontSize: 34 },
      segmentStyles: {
        date: { fill: darkText },
        connector: { fill: darkText },
        time: { fill: goldText },
      },
    },
    {
      id: "vacancies",
      type: "text",
      binding: "vacancyCount",
      box: { x: 120, y: 1615, width: 320, height: 75 },
      rotation: 0,
      style: {
        ...fieldText,
        maxLines: 1,
        maxFontSize: 76,
        minFontSize: 54,
        fill: "#ffffff",
        stroke: "#070707",
        strokeWidth: 2,
      },
    },
    {
      id: "vacancy-label",
      type: "text",
      binding: "vacancyLabel",
      box: { x: 120, y: 1695, width: 320, height: 44 },
      rotation: 0,
      style: {
        ...fieldText,
        maxLines: 1,
        maxFontSize: 42,
        minFontSize: 30,
        fill: "#f6c515",
      },
    },
  ],
});

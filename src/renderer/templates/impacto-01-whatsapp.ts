import { getSpecialtyConfig, type CompanyId, type SourceStrip, type SpecialtyId } from "@/renderer/config/companies";
import { IMPACTO_DISPLAY_FONT_FAMILY, IMPACTO_DISPLAY_FONT_WEIGHT } from "@/renderer/fonts/impacto-display-font";
import { artworkTemplateSchema, type ArtworkTemplate, type TemplateBox } from "@/renderer/schema/template-schema";

const SOURCE_WIDTH = 1023;
const SOURCE_HEIGHT = 1537;
const OUTPUT_WIDTH = 1080;
const OUTPUT_HEIGHT = 1350;
const FRAME_SOURCE_X = 40;
const FRAME_SOURCE_WIDTH = 960;
const FRAME_OUTPUT_X = 160;
const FRAME_OUTPUT_WIDTH = 760;
const SOURCE_TO_OUTPUT = OUTPUT_WIDTH / SOURCE_WIDTH;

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

function frameHeight(strip: SourceStrip): number {
  return Math.round(strip.height * FRAME_OUTPUT_WIDTH / FRAME_SOURCE_WIDTH);
}

function dynamicFieldBox(frame: TemplateBox): TemplateBox {
  return {
    x: 280,
    y: frame.y + 38,
    width: 585,
    height: Math.max(54, frame.height - 42),
  };
}

function buildWhatsappTemplate(companyId: CompanyId, specialtyId: SpecialtyId): ArtworkTemplate {
  const specialty = getSpecialtyConfig(companyId, specialtyId);
  const layout = specialty.whatsappLayout;
  const footerHeight = Math.round((SOURCE_HEIGHT - layout.footerSourceY) * SOURCE_TO_OUTPUT);
  const footerY = OUTPUT_HEIGHT - footerHeight;
  const originHeight = frameHeight(layout.origin);
  const destinationHeight = frameHeight(layout.destination);
  const forecastHeight = frameHeight(layout.forecast);
  const originY = footerY - originHeight - destinationHeight - forecastHeight;
  const originFrame = { x: FRAME_OUTPUT_X, y: originY, width: FRAME_OUTPUT_WIDTH, height: originHeight };
  const destinationFrame = { x: FRAME_OUTPUT_X, y: originY + originHeight, width: FRAME_OUTPUT_WIDTH, height: destinationHeight };
  const forecastFrame = { x: FRAME_OUTPUT_X, y: destinationFrame.y + destinationHeight, width: FRAME_OUTPUT_WIDTH, height: forecastHeight };
  const vacancyX = Math.round(layout.vacancyPanel.x * SOURCE_TO_OUTPUT);
  const vacancyWidth = Math.round(layout.vacancyPanel.width * SOURCE_TO_OUTPUT);
  const compactFooter = footerHeight < 120;
  const countHeight = compactFooter ? Math.max(40, Math.round(footerHeight * 0.57)) : Math.round(footerHeight * 0.52);
  const labelHeight = compactFooter ? Math.max(24, footerHeight - countHeight - 6) : Math.round(footerHeight * 0.3);
  const countY = footerY + (compactFooter ? 2 : 8);
  const labelY = compactFooter ? countY + countHeight - 2 : footerY + Math.round(footerHeight * 0.58);

  return artworkTemplateSchema.parse({
    schemaVersion: 1,
    id: `impacto-01-whatsapp-${companyId}-${specialty.id}`,
    name: `Impacto 01 — WhatsApp / ${specialty.label}`,
    canvas: {
      width: OUTPUT_WIDTH,
      height: OUTPUT_HEIGHT,
      backgroundColor: "#050505",
      safeArea: { x: 40, y: 35, width: 1000, height: 1280 },
    },
    layers: [
      {
        id: "background-fill",
        type: "rect",
        box: { x: 0, y: 0, width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT },
        fill: "#050505",
      },
      {
        id: "hero-art",
        type: "image",
        assetKey: "background",
        crop: { x: 0, y: 0, width: SOURCE_WIDTH, height: layout.heroCropHeight },
        box: { x: 80, y: 0, width: 920, height: originY },
        fit: "contain",
      },
      ...(["origin", "destination", "forecast"] as const).map((field) => {
        const strip = layout[field];
        const frame = field === "origin" ? originFrame : field === "destination" ? destinationFrame : forecastFrame;
        return {
          id: `${field}-frame`,
          type: "image" as const,
          assetKey: "background",
          crop: { x: FRAME_SOURCE_X, y: strip.y, width: FRAME_SOURCE_WIDTH, height: strip.height },
          box: frame,
          fit: "contain" as const,
        };
      }),
      {
        id: "footer-art",
        type: "image",
        assetKey: "background",
        crop: { x: 0, y: layout.footerSourceY, width: SOURCE_WIDTH, height: SOURCE_HEIGHT - layout.footerSourceY },
        box: { x: 0, y: footerY, width: OUTPUT_WIDTH, height: footerHeight },
        fit: "contain",
      },
      {
        id: "origin",
        type: "richText",
        binding: "origin",
        box: dynamicFieldBox(originFrame),
        style: { ...fieldText, maxFontSize: 60, minFontSize: 30 },
        segmentStyles: { city: { fill: darkText }, separator: { fill: darkText }, state: { fill: goldText } },
      },
      {
        id: "destination",
        type: "richText",
        binding: "destination",
        box: dynamicFieldBox(destinationFrame),
        style: { ...fieldText, maxFontSize: 60, minFontSize: 30 },
        segmentStyles: { city: { fill: darkText }, separator: { fill: darkText }, state: { fill: goldText } },
      },
      {
        id: "forecast",
        type: "richText",
        binding: "departure",
        box: dynamicFieldBox(forecastFrame),
        style: { ...fieldText, maxFontSize: 58, minFontSize: 30 },
        segmentStyles: { date: { fill: darkText }, connector: { fill: darkText }, time: { fill: goldText } },
      },
      {
        id: "vacancies",
        type: "text",
        binding: "vacancyCount",
        box: { x: vacancyX, y: countY, width: vacancyWidth, height: countHeight },
        style: {
          ...fieldText,
          maxLines: 1,
          maxFontSize: compactFooter ? 50 : 76,
          minFontSize: compactFooter ? 34 : 48,
          fill: "#ffffff",
          stroke: "#070707",
          strokeWidth: 2,
        },
      },
      {
        id: "vacancy-label",
        type: "text",
        binding: "vacancyLabel",
        box: { x: vacancyX, y: labelY, width: vacancyWidth, height: labelHeight },
        style: {
          ...fieldText,
          maxLines: 1,
          maxFontSize: compactFooter ? 28 : 42,
          minFontSize: compactFooter ? 20 : 28,
          fill: "#f6c515",
        },
      },
    ],
  });
}

const templateCache = new Map<string, ArtworkTemplate>();

export function resolveImpacto01WhatsappTemplate(companyId: CompanyId, specialtyId: SpecialtyId): ArtworkTemplate {
  const specialty = getSpecialtyConfig(companyId, specialtyId);
  const key = `${companyId}:${specialty.id}`;
  const cached = templateCache.get(key);
  if (cached) return cached;
  const template = buildWhatsappTemplate(companyId, specialty.id);
  templateCache.set(key, template);
  return template;
}

export const impacto01WhatsappTemplate = resolveImpacto01WhatsappTemplate("resgate116", "leve");

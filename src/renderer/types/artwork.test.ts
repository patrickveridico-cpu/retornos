import { expect, it } from "vitest";
import { formatForecast, vacancyLabel, type ArtworkData } from "./artwork";
import {
  IMPACTO_DISPLAY_FONT_FAMILY,
  IMPACTO_DISPLAY_FONT_WEIGHT,
} from "@/renderer/fonts/impacto-display-font";
import { artworkTemplateSchema } from "@/renderer/schema/template-schema";
import { impacto01Template } from "@/renderer/templates/impacto-01";
import { canvasFont } from "@/renderer/text-layout/measure";
import { getDefaultAssets } from "@/renderer/assets/default-assets";

const baseData: ArtworkData = {
  cityOrigin: "Mafra",
  stateOrigin: "SC",
  cityDestination: "Curitiba",
  stateDestination: "PR",
  forecastMode: "time",
  date: "2026-08-14",
  time: "12:00",
  vacancies: 1,
  showVacancies: true,
  companyId: "resgate116",
  specialtyId: "leve",
};

it("mantém o canvas canônico em 1080 × 1920", () => {
  expect(impacto01Template.canvas.width).toBe(1080);
  expect(impacto01Template.canvas.height).toBe(1920);
});

it("mantém todos os dados dinâmicos integralmente dentro da área segura", () => {
  const safe = impacto01Template.canvas.safeArea;
  const dynamicLayerIds = ["origin", "destination", "forecast", "vacancies", "vacancy-label"];
  const routeLayers = impacto01Template.layers.filter((layer) => dynamicLayerIds.includes(layer.id));

  expect(routeLayers).toHaveLength(dynamicLayerIds.length);
  for (const layer of routeLayers) {
    expect("box" in layer).toBe(true);
    if (!("box" in layer)) continue;
    expect(layer.box.x).toBeGreaterThanOrEqual(safe.x);
    expect(layer.box.y).toBeGreaterThanOrEqual(safe.y);
    expect(layer.box.x + layer.box.width).toBeLessThanOrEqual(safe.x + safe.width);
    expect(layer.box.y + layer.box.height).toBeLessThanOrEqual(safe.y + safe.height);
  }
});

it("resolve a arte-base pela empresa e especialidade", () => {
  const assets = getDefaultAssets("resgate116", "leve");

  expect(assets).toEqual({ background: "/assets/backgrounds/leve resgate.png" });
});

it("mantém a guia de área segura fora das camadas exportáveis", () => {
  const exportableContent = JSON.stringify(impacto01Template.layers);

  expect(exportableContent).not.toContain("ÁREA SEGURA");
  expect(exportableContent).not.toContain("safe-area-guide");
});

it("aplica a família display exclusiva sem fallback nos dados dinâmicos", () => {
  const displayLayerIds = ["origin", "destination", "forecast", "vacancies", "vacancy-label"];
  const displayLayers = impacto01Template.layers.filter((layer) => displayLayerIds.includes(layer.id));

  expect(displayLayers).toHaveLength(displayLayerIds.length);
  for (const layer of displayLayers) {
    expect(layer.type === "text" || layer.type === "richText").toBe(true);
    if (layer.type !== "text" && layer.type !== "richText") continue;
    expect(layer.style.fontFamily).toBe(IMPACTO_DISPLAY_FONT_FAMILY);
    expect(layer.style.fontWeight).toBe(IMPACTO_DISPLAY_FONT_WEIGHT);
    expect(layer.style.fontStyle).toBe("normal");
    expect(canvasFont(layer.style, 48)).toBe(`normal 900 48px ${IMPACTO_DISPLAY_FONT_FAMILY}`);
  }
});

it("renderiza somente a arte-base e os dados dinâmicos", () => {
  const layerIds = impacto01Template.layers.map((layer) => layer.id);
  const layerTypes = impacto01Template.layers.map((layer) => layer.type);

  expect(layerIds).toEqual(["background", "origin", "destination", "forecast", "vacancies", "vacancy-label"]);
  expect(layerTypes).toEqual(["background", "richText", "richText", "richText", "text", "text"]);
  expect(layerIds).not.toContain("vehicle");
  expect(impacto01Template.layers[0]).toMatchObject({ type: "background", fit: "contain" });
});

it("aplica os eixos locais medidos dos campos rasterizados", () => {
  const byId = Object.fromEntries(impacto01Template.layers.map((layer) => [layer.id, layer]));

  expect(byId.origin).toMatchObject({ box: { x: 200, y: 1204, width: 780, height: 64 }, rotation: 0 });
  expect(byId.destination).toMatchObject({ box: { x: 200, y: 1360, width: 780, height: 64 }, rotation: 0 });
  expect(byId.forecast).toMatchObject({ box: { x: 200, y: 1510, width: 780, height: 64 }, rotation: 0 });
});

it("separa número e rótulo dentro da moldura de vagas", () => {
  const count = impacto01Template.layers.find((layer) => layer.id === "vacancies");
  const label = impacto01Template.layers.find((layer) => layer.id === "vacancy-label");

  expect(count).toMatchObject({ box: { x: 120, y: 1615, width: 320, height: 75 }, rotation: 0 });
  expect(label).toMatchObject({ box: { x: 120, y: 1695, width: 320, height: 44 }, rotation: 0 });
  if (!count || !("box" in count) || !label || !("box" in label)) return;
  expect(count.box.y + count.box.height).toBeLessThan(label.box.y);
});

it("mantém arco e seta disponíveis no schema para outros templates", () => {
  const parsed = artworkTemplateSchema.parse({
    schemaVersion: 1,
    id: "graphic-capabilities",
    name: "Graphic capabilities",
    canvas: {
      width: 1080,
      height: 1920,
      backgroundColor: "#000000",
      safeArea: { x: 80, y: 80, width: 920, height: 1760 },
    },
    layers: [
      {
        id: "sample-arc",
        type: "arc",
        x: 540,
        y: 400,
        innerRadius: 120,
        outerRadius: 132,
        angle: 210,
        fill: "#f6c515",
      },
      {
        id: "sample-arrow",
        type: "arrow",
        points: [320, 420, 760, 420],
        stroke: "#f6c515",
        strokeWidth: 8,
        pointerLength: 24,
        pointerWidth: 18,
      },
    ],
  });

  expect(parsed.layers.map((layer) => layer.type)).toEqual(["arc", "arrow"]);
});

it("formata os dois modos de previsão", () => {
  expect(formatForecast(baseData)).toBe("ÀS 12:00");
  expect(formatForecast({ ...baseData, forecastMode: "date-time" })).toBe("14/08 ÀS 12:00");
});

it("pluraliza vagas pela regra de domínio", () => {
  expect(vacancyLabel(1)).toBe("VAGA");
  expect(vacancyLabel(0)).toBe("VAGAS");
  expect(vacancyLabel(2)).toBe("VAGAS");
});

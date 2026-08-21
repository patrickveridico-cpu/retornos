import { describe, expect, it } from "vitest";
import { impacto01Template } from "./impacto-01";
import { impacto01WhatsappTemplate, resolveImpacto01WhatsappTemplate } from "./impacto-01-whatsapp";
import { applyEditableState, createInitialEditableState, scaleEditableElement } from "@/renderer/editing/editable-layout";
import type { CompanyId, SpecialtyId } from "@/renderer/config/companies";
import type { TemplateLayer } from "@/renderer/schema/template-schema";

const combinations: Array<[CompanyId, SpecialtyId]> = [
  ["resgate116", "leve"],
  ["resgate116", "pranchaToco"],
  ["resgate116", "carreta"],
  ["resgate116", "lanca"],
  ["autoElite", "leve"],
  ["autoElite", "carreta"],
  ["autoElite", "lanca"],
];

function imageLayers(template: ReturnType<typeof resolveImpacto01WhatsappTemplate>) {
  return template.layers.filter(
    (layer): layer is Extract<TemplateLayer, { type: "image" }> => layer.type === "image" && Boolean(layer.crop),
  );
}

it("mantém os dois formatos de exportação", () => {
  expect(impacto01Template.canvas).toMatchObject({ width: 1080, height: 1920 });
  expect(impacto01WhatsappTemplate.canvas).toMatchObject({ width: 1080, height: 1350 });
});

describe.each(combinations)("WhatsApp %s / %s", (companyId, specialtyId) => {
  const template = resolveImpacto01WhatsappTemplate(companyId, specialtyId);

  it("resolve um template próprio pelo contexto completo", () => {
    expect(template.id).toBe(`impacto-01-whatsapp-${companyId}-${specialtyId}`);
    expect(template.canvas).toMatchObject({ width: 1080, height: 1350 });
    expect(template.layers.map((layer) => layer.id)).toEqual(expect.arrayContaining([
      "hero-art", "origin-frame", "destination-frame", "forecast-frame", "footer-art",
      "origin", "destination", "forecast", "vacancies", "vacancy-label",
    ]));
  });

  it("mantém o hero contínuo e nenhum limite de crop atravessa Vazio", () => {
    const vazioTop = 260;
    const vazioBottom = 500;
    const croppedLayers = imageLayers(template);
    const hero = croppedLayers.find((layer) => layer.id === "hero-art");
    const originFrame = croppedLayers.find((layer) => layer.id === "origin-frame");
    const destinationFrame = croppedLayers.find((layer) => layer.id === "destination-frame");
    const forecastFrame = croppedLayers.find((layer) => layer.id === "forecast-frame");
    const footer = croppedLayers.find((layer) => layer.id === "footer-art");
    const cropBoundaries = croppedLayers.flatMap((layer) => (
      layer.crop ? [layer.crop.y, layer.crop.y + layer.crop.height] : []
    ));

    expect(hero?.crop).toMatchObject({ x: 0, y: 0, width: 1023 });
    expect(hero?.crop && hero.crop.y + hero.crop.height).toBeGreaterThan(900);
    expect(hero?.crop && originFrame?.crop ? hero.crop.y + hero.crop.height : null).toBe(originFrame?.crop?.y);
    expect(originFrame?.crop && destinationFrame?.crop ? originFrame.crop.y + originFrame.crop.height : null)
      .toBeLessThanOrEqual(destinationFrame?.crop?.y ?? 0);
    expect(destinationFrame?.crop && forecastFrame?.crop ? destinationFrame.crop.y + destinationFrame.crop.height : null)
      .toBeLessThanOrEqual(forecastFrame?.crop?.y ?? 0);
    expect(forecastFrame?.crop && footer?.crop ? forecastFrame.crop.y + forecastFrame.crop.height : null)
      .toBeLessThanOrEqual(footer?.crop?.y ?? 0);
    expect(croppedLayers.some((layer) => layer.id === "title-art" || layer.id === "truck-art")).toBe(false);
    expect(cropBoundaries.filter((boundary) => boundary > vazioTop && boundary < vazioBottom)).toEqual([]);
  });

  it("usa crops válidos, ordenados e caixas dinâmicas dentro dos campos", () => {
    const croppedLayers = imageLayers(template);
    for (const layer of croppedLayers) {
      expect(layer.crop).toBeDefined();
      if (!layer.crop) continue;
      expect(layer.crop.x).toBeGreaterThanOrEqual(0);
      expect(layer.crop.y).toBeGreaterThanOrEqual(0);
      expect(layer.crop.x + layer.crop.width).toBeLessThanOrEqual(1023);
      expect(layer.crop.y + layer.crop.height).toBeLessThanOrEqual(1537);
      expect(layer.box.x + layer.box.width).toBeLessThanOrEqual(1080);
      expect(layer.box.y + layer.box.height).toBeLessThanOrEqual(1350);
    }

    for (const id of ["origin", "destination", "forecast"] as const) {
      const frame = template.layers.find((layer) => layer.id === `${id}-frame`);
      const text = template.layers.find((layer) => layer.id === id);
      expect(frame && "box" in frame).toBe(true);
      expect(text && "box" in text).toBe(true);
      if (!frame || !("box" in frame) || !text || !("box" in text)) continue;
      expect(text.box.x).toBeGreaterThanOrEqual(frame.box.x);
      expect(text.box.y).toBeGreaterThanOrEqual(frame.box.y);
      expect(text.box.x + text.box.width).toBeLessThanOrEqual(frame.box.x + frame.box.width);
      expect(text.box.y + text.box.height).toBeLessThanOrEqual(frame.box.y + frame.box.height);
    }
  });
});

it("não reutiliza a geometria de outra especialidade no WhatsApp", () => {
  const leve = resolveImpacto01WhatsappTemplate("resgate116", "leve");
  const lanca = resolveImpacto01WhatsappTemplate("resgate116", "lanca");
  const leveOriginCrop = imageLayers(leve).find((layer) => layer.id === "origin-frame")?.crop;
  const lancaOriginCrop = imageLayers(lanca).find((layer) => layer.id === "origin-frame")?.crop;
  const leveOrigin = leve.layers.find((layer) => layer.id === "origin");
  const lancaOrigin = lanca.layers.find((layer) => layer.id === "origin");

  expect(leve).not.toBe(lanca);
  expect(leveOriginCrop).not.toEqual(lancaOriginCrop);
  expect(leveOrigin && "box" in leveOrigin ? leveOrigin.box : null)
    .not.toEqual(lancaOrigin && "box" in lancaOrigin ? lancaOrigin.box : null);
});

it("preserva ajustes manuais independentes por formato", () => {
  const storyState = createInitialEditableState();
  const whatsappState = scaleEditableElement(createInitialEditableState(), "origin", 0.12);
  const story = applyEditableState(impacto01Template, storyState);
  const whatsapp = applyEditableState(impacto01WhatsappTemplate, whatsappState);
  const storyOrigin = story.layers.find((layer) => layer.id === "origin");
  const whatsappOrigin = whatsapp.layers.find((layer) => layer.id === "origin");

  expect(storyOrigin && "box" in storyOrigin ? storyOrigin.box.width : null).toBe(780);
  expect(whatsappOrigin && "box" in whatsappOrigin ? whatsappOrigin.box.width : null).toBeCloseTo(655.2);
  expect(story.canvas.height).toBe(1920);
  expect(whatsapp.canvas.height).toBe(1350);
});

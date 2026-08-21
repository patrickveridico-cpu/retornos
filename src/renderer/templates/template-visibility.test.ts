import { describe, expect, it } from "vitest";
import { impacto01Template } from "./impacto-01";
import { impacto01WhatsappTemplate } from "./impacto-01-whatsapp";
import { applyVacancyVisibility, VACANCY_TEXT_LAYER_IDS } from "./template-visibility";

describe.each([
  ["Status / Story", impacto01Template, 1920],
  ["WhatsApp / Compartilhar", impacto01WhatsappTemplate, 1350],
] as const)("visibilidade de vagas em %s", (_name, template, expectedHeight) => {
  it("mantém número e rótulo quando ativa", () => {
    const visible = applyVacancyVisibility(template, true);
    expect(visible).toBe(template);
    expect(VACANCY_TEXT_LAYER_IDS.every((id) => visible.layers.some((layer) => layer.id === id))).toBe(true);
    expect(visible.canvas).toMatchObject({ width: 1080, height: expectedHeight });
  });

  it("remove somente os textos dinâmicos quando desativada", () => {
    const hidden = applyVacancyVisibility(template, false);
    const hiddenIds = hidden.layers.map((layer) => layer.id);
    expect(VACANCY_TEXT_LAYER_IDS.every((id) => !hiddenIds.includes(id))).toBe(true);
    expect(hidden.layers).toEqual(template.layers.filter((layer) => !VACANCY_TEXT_LAYER_IDS.includes(layer.id as never)));
    expect(hidden.canvas).toEqual(template.canvas);
  });
});

it("preserva o painel rasterizado de vagas no modo WhatsApp", () => {
  const hidden = applyVacancyVisibility(impacto01WhatsappTemplate, false);
  const footer = hidden.layers.find((layer) => layer.id === "footer-art");
  expect(footer).toMatchObject({
    type: "image",
    crop: { x: 0, width: 1023 },
    box: { x: 0, width: 1080 },
  });
});

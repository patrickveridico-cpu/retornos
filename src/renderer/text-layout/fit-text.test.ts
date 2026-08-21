import { expect, it } from "vitest";
import { fitText } from "./fit-text";
import type { TextStyle } from "@/renderer/schema/template-schema";
import { impacto01Template } from "@/renderer/templates/impacto-01";
import { impacto01WhatsappTemplate } from "@/renderer/templates/impacto-01-whatsapp";

const style: TextStyle = {
  fontFamily: "Arial",
  fontStyle: "bold",
  maxFontSize: 88,
  minFontSize: 38,
  maxLines: 2,
  align: "center",
  verticalAlign: "middle",
  lineHeight: 1.05,
  letterSpacing: 1,
  fill: "#fff",
  stroke: "#000",
  strokeWidth: 2,
  uppercase: true,
};

const measure = (text: string, size: number) => text.length * size * 0.58;

for (const label of [
  "MAFRA / SC",
  "CUNHA PORÃ / SC",
  "BALNEÁRIO CAMBORIÚ / SC",
  "SÃO JOSÉ DO RIO PRETO / SP",
]) {
  it(`mantém ${label} dentro da caixa`, () => {
    const [city, state] = label.split(" / ");
    const result = fitText({
      runs: [
        { text: city, fill: "#fff" },
        { text: "/", fill: "#fff" },
        { text: state, fill: "#ffd43b" },
      ],
      box: { x: 0, y: 0, width: 820, height: 190 },
      style,
      measure,
    });
    expect(result.fits).toBe(true);
    expect(result.lines.length).toBeLessThanOrEqual(2);
    expect(result.lines.every((line) => line.width <= 820)).toBe(true);
  });
}

const whatsappRouteLayer = impacto01WhatsappTemplate.layers.find((layer) => layer.id === "origin");
if (!whatsappRouteLayer || whatsappRouteLayer.type !== "richText") {
  throw new Error("Camada de origem do Impacto 01 4:5 não encontrada");
}

for (const label of [
  "MAFRA / SC",
  "CUNHA PORÃ / SC",
  "BALNEÁRIO CAMBORIÚ / SC",
  "SÃO JOSÉ DO RIO PRETO / SP",
]) {
  it(`encaixa ${label} na caixa 4:5 do Impacto 01`, () => {
    const [city, state] = label.split(" / ");
    const result = fitText({
      runs: [
        { text: city, fill: "#fff" },
        { text: "/", fill: "#fff" },
        { text: state, fill: "#d89a00" },
      ],
      box: whatsappRouteLayer.box,
      style: whatsappRouteLayer.style,
      measure,
    });

    expect(result.fits).toBe(true);
    expect(result.lines.length).toBeLessThanOrEqual(2);
    expect(result.lines.every((line) => line.width <= whatsappRouteLayer.box.width)).toBe(true);
  });
}

const impactRouteLayer = impacto01Template.layers.find((layer) => layer.id === "origin");
if (!impactRouteLayer || impactRouteLayer.type !== "richText") {
  throw new Error("Camada de origem do Impacto 01 não encontrada");
}

for (const label of [
  "MAFRA / SC",
  "CUNHA PORÃ / SC",
  "BALNEÁRIO CAMBORIÚ / SC",
  "SÃO JOSÉ DO RIO PRETO / SP",
]) {
  it(`encaixa ${label} na caixa real do Impacto 01`, () => {
    const [city, state] = label.split(" / ");
    const result = fitText({
      runs: [
        { text: city, fill: "#fff" },
        { text: "/", fill: "#fff" },
        { text: state, fill: "#f6b719" },
      ],
      box: impactRouteLayer.box,
      style: impactRouteLayer.style,
      measure,
    });
    const reconstructed = result.lines.flatMap((line) => line.runs.map((run) => run.text)).join(" ");
    expect(result.fits).toBe(true);
    expect(result.lines.length).toBeLessThanOrEqual(2);
    expect(result.lines.every((line) => line.width <= impactRouteLayer.box.width)).toBe(true);
    expect(reconstructed).toBe(label);
  });
}

const impactForecastLayer = impacto01Template.layers.find((layer) => layer.id === "forecast");
if (!impactForecastLayer || impactForecastLayer.type !== "richText") {
  throw new Error("Camada de previsão do Impacto 01 não encontrada");
}

for (const forecast of ["ÀS 12:00", "14/08 ÀS 12:00"]) {
  it(`encaixa ${forecast} no campo de previsão da arte-base`, () => {
    const result = fitText({
      runs: [{ text: forecast, fill: "#111111" }],
      box: impactForecastLayer.box,
      style: impactForecastLayer.style,
      measure,
    });

    expect(result.fits).toBe(true);
    expect(result.lines.length).toBeLessThanOrEqual(2);
    expect(result.lines.every((line) => line.width <= impactForecastLayer.box.width)).toBe(true);
  });
}

const vacancyLayers = impacto01Template.layers.filter(
  (layer) => layer.id === "vacancies" || layer.id === "vacancy-label",
);

for (const [count, label] of [["1", "VAGA"], ["2", "VAGAS"]] as const) {
  it(`encaixa ${count} ${label} na moldura rasterizada de vagas`, () => {
    for (const layer of vacancyLayers) {
      if (layer.type !== "text") continue;
      const value = layer.id === "vacancies" ? count : label;
      const result = fitText({ runs: [{ text: value, fill: layer.style.fill }], box: layer.box, style: layer.style, measure });
      expect(result.fits).toBe(true);
      expect(result.lines).toHaveLength(1);
    }
  });
}

it("preserva todos os caracteres de rótulos fixos com letterSpacing", () => {
  const labelStyle = { ...style, maxFontSize: 27, minFontSize: 22, maxLines: 1, letterSpacing: 5 };
  const result = fitText({
    runs: [{ text: "COM DESTINO A", fill: "#f6b719" }],
    box: { x: 0, y: 0, width: 820, height: 44 },
    style: labelStyle,
    measure,
  });
  const rendered = result.lines[0].runs.map((run) => run.text).join(" ");
  expect(result.fits).toBe(true);
  expect(rendered).toBe("COM DESTINO A");
});

it("informa quando nem o tamanho mínimo cabe", () => {
  const result = fitText({
    runs: [{ text: "X".repeat(400), fill: "#fff" }],
    box: { x: 0, y: 0, width: 80, height: 40 },
    style,
    measure,
  });
  expect(result.fits).toBe(false);
});

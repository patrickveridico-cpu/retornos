import { expect, it, vi } from "vitest";
import { impacto01Template } from "@/renderer/templates/impacto-01";
import {
  applyEditableState,
  createInitialEditableState,
  editableElementBounds,
  MAX_EDITABLE_SCALE,
  MIN_EDITABLE_SCALE,
  moveEditableElement,
  nudgeEditableElement,
  resetEditableElement,
  scaleEditableElement,
} from "./editable-layout";
import { exportStageWithoutEditor } from "./export-stage";

it("aplica posição e tamanho às mesmas camadas usadas na exportação", () => {
  let state = createInitialEditableState();
  state = moveEditableElement(state, "origin", 37, -14);
  state = scaleEditableElement(state, "origin", 0.1);
  const positioned = applyEditableState(impacto01Template, state);
  const moved = positioned.layers.find((layer) => layer.id === "origin");

  expect(moved && "box" in moved ? moved.box : null).toEqual({ x: 198, y: 1186.8, width: 858, height: 70.4 });
  expect(moved?.type === "richText" ? moved.style.maxFontSize : null).toBeCloseTo(90.2);
});

it("aumenta origem e diminui destino de forma independente", () => {
  let state = createInitialEditableState();
  state = scaleEditableElement(state, "origin", 0.12);
  state = scaleEditableElement(state, "destination", -0.08);

  expect(state.origin.scale).toBe(1.12);
  expect(state.destination.scale).toBe(0.92);
  expect(state.forecast.scale).toBe(1);
  expect(state.vacancies.scale).toBe(1);
});

it("respeita os limites mínimo e máximo", () => {
  let state = createInitialEditableState();
  state = scaleEditableElement(state, "origin", -10);
  state = scaleEditableElement(state, "destination", 10);

  expect(state.origin.scale).toBe(MIN_EDITABLE_SCALE);
  expect(state.destination.scale).toBe(MAX_EDITABLE_SCALE);
});

it("move e escala número e rótulo de vagas como um único grupo", () => {
  let state = createInitialEditableState();
  state = moveEditableElement(state, "vacancies", -20, 11);
  state = scaleEditableElement(state, "vacancies", 0.1);
  const positioned = applyEditableState(impacto01Template, state);
  const count = positioned.layers.find((layer) => layer.id === "vacancies");
  const label = positioned.layers.find((layer) => layer.id === "vacancy-label");

  expect(count && "box" in count ? count.box : null).toEqual({ x: 84, y: 1619.8, width: 352, height: 82.5 });
  expect(label && "box" in label ? label.box : null).toEqual({ x: 84, y: 1707.8, width: 352, height: 48.4 });
  expect(editableElementBounds(impacto01Template, "vacancies")).toEqual({ x: 120, y: 1615, width: 320, height: 124 });
});

it("move o elemento selecionado um pixel por tecla direcional", () => {
  let state = createInitialEditableState();
  state = nudgeEditableElement(state, "forecast", "ArrowLeft");
  state = nudgeEditableElement(state, "forecast", "ArrowDown");

  expect(state.forecast).toEqual({ offsetX: -1, offsetY: 1, scale: 1 });
  expect(state.origin).toEqual({ offsetX: 0, offsetY: 0, scale: 1 });
});

it("reseta somente posição e tamanho do elemento selecionado", () => {
  let state = createInitialEditableState();
  state = moveEditableElement(state, "origin", 20, -8);
  state = scaleEditableElement(state, "origin", 0.14);
  state = scaleEditableElement(state, "destination", -0.08);
  state = resetEditableElement(state, "origin");

  expect(state.origin).toEqual({ offsetX: 0, offsetY: 0, scale: 1 });
  expect(state.destination.scale).toBe(0.92);
});

it("oculta controles e seleção durante a captura PNG", () => {
  let visible = true;
  const editorLayer = {
    visible: vi.fn((next?: boolean) => {
      if (typeof next === "boolean") visible = next;
      return visible;
    }),
    draw: vi.fn(),
  };
  const stage = {
    toDataURL: vi.fn(() => {
      expect(visible).toBe(false);
      return "data:image/png;base64,exported";
    }),
  };

  expect(exportStageWithoutEditor(stage, editorLayer)).toBe("data:image/png;base64,exported");
  expect(visible).toBe(true);
  expect(editorLayer.draw).toHaveBeenCalledTimes(2);
});

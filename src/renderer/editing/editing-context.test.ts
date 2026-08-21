import { expect, it } from "vitest";
import { moveEditableElement, scaleEditableElement } from "./editable-layout";
import { editingContextKey, editingStateForContext, updateEditingContext, type EditingStatesByContext } from "./editing-context";

it("isola posição e escala por empresa, especialidade e formato", () => {
  const resgateStory = editingContextKey("resgate116", "leve", "story");
  const resgateWhatsapp = editingContextKey("resgate116", "leve", "whatsapp");
  const autoEliteStory = editingContextKey("autoElite", "leve", "story");
  let states: EditingStatesByContext = {};

  states = updateEditingContext(states, resgateStory, (current) => (
    scaleEditableElement(moveEditableElement(current, "origin", 24, -12), "origin", 0.12)
  ));

  expect(editingStateForContext(states, resgateStory).origin).toEqual({ offsetX: 24, offsetY: -12, scale: 1.12 });
  expect(editingStateForContext(states, resgateWhatsapp).origin).toEqual({ offsetX: 0, offsetY: 0, scale: 1 });
  expect(editingStateForContext(states, autoEliteStory).origin).toEqual({ offsetX: 0, offsetY: 0, scale: 1 });
});

it("restaura o ajuste anterior ao retornar ao mesmo contexto", () => {
  const first = editingContextKey("resgate116", "carreta", "whatsapp");
  const second = editingContextKey("autoElite", "carreta", "whatsapp");
  let states: EditingStatesByContext = updateEditingContext({}, first, (current) => (
    moveEditableElement(current, "vacancies", -18, 9)
  ));
  states = updateEditingContext(states, second, (current) => moveEditableElement(current, "vacancies", 30, -5));

  expect(editingStateForContext(states, first).vacancies).toEqual({ offsetX: -18, offsetY: 9, scale: 1 });
  expect(editingStateForContext(states, second).vacancies).toEqual({ offsetX: 30, offsetY: -5, scale: 1 });
});

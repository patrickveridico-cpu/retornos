import type { ArtworkTemplate, TemplateBox, TemplateLayer } from "@/renderer/schema/template-schema";

export const EDITABLE_ELEMENT_IDS = ["origin", "destination", "forecast", "vacancies"] as const;
export const MIN_EDITABLE_SCALE = 0.6;
export const MAX_EDITABLE_SCALE = 1.6;

export type EditableElementId = (typeof EDITABLE_ELEMENT_IDS)[number];
export type NudgeKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown";

export interface EditableTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
}

export type EditableState = Record<EditableElementId, EditableTransform>;

const editableLayers: Record<EditableElementId, string[]> = {
  origin: ["origin"],
  destination: ["destination"],
  forecast: ["forecast"],
  vacancies: ["vacancies", "vacancy-label"],
};

export function createInitialEditableState(): EditableState {
  return {
    origin: { offsetX: 0, offsetY: 0, scale: 1 },
    destination: { offsetX: 0, offsetY: 0, scale: 1 },
    forecast: { offsetX: 0, offsetY: 0, scale: 1 },
    vacancies: { offsetX: 0, offsetY: 0, scale: 1 },
  };
}

export function editableElementForLayer(layerId: string): EditableElementId | null {
  return EDITABLE_ELEMENT_IDS.find((elementId) => editableLayers[elementId].includes(layerId)) ?? null;
}

export function editableElementBounds(template: ArtworkTemplate, elementId: EditableElementId): TemplateBox {
  const boxes = template.layers
    .filter((layer) => editableLayers[elementId].includes(layer.id) && "box" in layer)
    .map((layer) => (layer as TemplateLayer & { box: TemplateBox }).box);

  if (boxes.length === 0) throw new Error(`Elemento editável sem caixa: ${elementId}`);

  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

function scaleBox(box: TemplateBox, group: TemplateBox, transform: EditableTransform): TemplateBox {
  const centerX = group.x + group.width / 2;
  const centerY = group.y + group.height / 2;
  const precise = (value: number) => Math.round(value * 1000) / 1000;
  return {
    x: precise(centerX + transform.offsetX + (box.x - centerX) * transform.scale),
    y: precise(centerY + transform.offsetY + (box.y - centerY) * transform.scale),
    width: precise(box.width * transform.scale),
    height: precise(box.height * transform.scale),
  };
}

export function editableElementTransformedBounds(
  template: ArtworkTemplate,
  elementId: EditableElementId,
  transform: EditableTransform,
): TemplateBox {
  const bounds = editableElementBounds(template, elementId);
  return scaleBox(bounds, bounds, transform);
}

function transformLayer(template: ArtworkTemplate, layer: TemplateLayer, state: EditableState): TemplateLayer {
  const elementId = editableElementForLayer(layer.id);
  if (!elementId || !("box" in layer)) return layer;
  const transform = state[elementId];
  const group = editableElementBounds(template, elementId);
  const transformed = { ...layer, box: scaleBox(layer.box, group, transform) };
  if (layer.type !== "text" && layer.type !== "richText") return transformed as TemplateLayer;
  return {
    ...transformed,
    style: {
      ...layer.style,
      maxFontSize: layer.style.maxFontSize * transform.scale,
      minFontSize: layer.style.minFontSize * transform.scale,
    },
  } as TemplateLayer;
}

export function applyEditableState(template: ArtworkTemplate, state: EditableState): ArtworkTemplate {
  return { ...template, layers: template.layers.map((layer) => transformLayer(template, layer, state)) };
}

export function moveEditableElement(
  state: EditableState,
  elementId: EditableElementId,
  offsetX: number,
  offsetY: number,
): EditableState {
  return { ...state, [elementId]: { ...state[elementId], offsetX, offsetY } };
}

export function nudgeEditableElement(state: EditableState, elementId: EditableElementId, key: NudgeKey): EditableState {
  const direction: Record<NudgeKey, { x: number; y: number }> = {
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
  };
  return moveEditableElement(
    state,
    elementId,
    state[elementId].offsetX + direction[key].x,
    state[elementId].offsetY + direction[key].y,
  );
}

export function scaleEditableElement(state: EditableState, elementId: EditableElementId, delta: number): EditableState {
  const nextScale = Math.min(MAX_EDITABLE_SCALE, Math.max(MIN_EDITABLE_SCALE, state[elementId].scale + delta));
  return { ...state, [elementId]: { ...state[elementId], scale: Math.round(nextScale * 100) / 100 } };
}

export function resetEditableElement(state: EditableState, elementId: EditableElementId): EditableState {
  return { ...state, [elementId]: { offsetX: 0, offsetY: 0, scale: 1 } };
}

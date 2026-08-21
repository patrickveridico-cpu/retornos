import type { CompanyId, SpecialtyId } from "@/renderer/config/companies";
import { createInitialEditableState, type EditableState } from "./editable-layout";

export type ArtworkFormat = "story" | "whatsapp";
export type EditingContextKey = `${CompanyId}:${SpecialtyId}:${ArtworkFormat}`;
export type EditingStatesByContext = Partial<Record<EditingContextKey, EditableState>>;

export function editingContextKey(
  companyId: CompanyId,
  specialtyId: SpecialtyId,
  format: ArtworkFormat,
): EditingContextKey {
  return `${companyId}:${specialtyId}:${format}`;
}

export function editingStateForContext(states: EditingStatesByContext, key: EditingContextKey): EditableState {
  return states[key] ?? createInitialEditableState();
}

export function updateEditingContext(
  states: EditingStatesByContext,
  key: EditingContextKey,
  update: EditableState | ((current: EditableState) => EditableState),
): EditingStatesByContext {
  const current = editingStateForContext(states, key);
  return { ...states, [key]: typeof update === "function" ? update(current) : update };
}

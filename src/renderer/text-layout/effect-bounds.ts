import type { TextStyle } from "@/renderer/schema/template-schema";
import type { TextEffectInsets } from "./types";

export function getTextEffectInsets(style: TextStyle): TextEffectInsets {
  const stroke = style.strokeWidth / 2;
  const insets: TextEffectInsets = { top: stroke, right: stroke, bottom: stroke, left: stroke };
  const shadows = [...(style.shadow ? [style.shadow] : []), ...(style.shadows ?? [])];

  for (const shadow of shadows) {
    insets.left = Math.max(insets.left, shadow.blur + Math.max(0, -shadow.offsetX));
    insets.right = Math.max(insets.right, shadow.blur + Math.max(0, shadow.offsetX));
    insets.top = Math.max(insets.top, shadow.blur + Math.max(0, -shadow.offsetY));
    insets.bottom = Math.max(insets.bottom, shadow.blur + Math.max(0, shadow.offsetY));
  }

  if (style.extrusion) {
    insets.left = Math.max(insets.left, Math.max(0, -style.extrusion.offsetX) + stroke);
    insets.right = Math.max(insets.right, Math.max(0, style.extrusion.offsetX) + stroke);
    insets.top = Math.max(insets.top, Math.max(0, -style.extrusion.offsetY) + stroke);
    insets.bottom = Math.max(insets.bottom, Math.max(0, style.extrusion.offsetY) + stroke);
  }

  return insets;
}

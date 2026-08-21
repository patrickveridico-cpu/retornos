export const RESGATE_DISPLAY_FONT_FAMILY = "ResgateBarlowCondensedBlack";
export const RESGATE_DISPLAY_FONT_WEIGHT = 900;
export const RESGATE_DISPLAY_FONT_SAMPLE = "GUINCHO RETORNANDO MAFRA CURITIBA";
export const RESGATE_DISPLAY_FONT_DESCRIPTOR = `${RESGATE_DISPLAY_FONT_WEIGHT} 16px "${RESGATE_DISPLAY_FONT_FAMILY}"`;

export type DisplayFontLoadState = "checking" | "loaded" | "not-loaded";

export interface DisplayFontStatus {
  state: DisplayFontLoadState;
  check: boolean;
}

export async function loadResgateDisplayFont(): Promise<DisplayFontStatus> {
  await document.fonts.load(RESGATE_DISPLAY_FONT_DESCRIPTOR, RESGATE_DISPLAY_FONT_SAMPLE);
  const check = document.fonts.check(RESGATE_DISPLAY_FONT_DESCRIPTOR, RESGATE_DISPLAY_FONT_SAMPLE);
  return { state: check ? "loaded" : "not-loaded", check };
}

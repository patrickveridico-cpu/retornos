export const IMPACTO_DISPLAY_FONT_FAMILY = "ResgateMinhaFonte";
export const IMPACTO_DISPLAY_FONT_WEIGHT = 900;
export const IMPACTO_DISPLAY_FONT_SAMPLE = "Á Ã Ç É Í Ó Ú À MAFRA CURITIBA RETORNANDO";
export const IMPACTO_DISPLAY_FONT_DESCRIPTOR = `${IMPACTO_DISPLAY_FONT_WEIGHT} 16px "${IMPACTO_DISPLAY_FONT_FAMILY}"`;

export type ImpactoFontLoadState = "checking" | "loaded" | "not-loaded";

export interface ImpactoFontStatus {
  state: ImpactoFontLoadState;
  check: boolean;
}

export async function loadImpactoDisplayFont(): Promise<ImpactoFontStatus> {
  await document.fonts.load(IMPACTO_DISPLAY_FONT_DESCRIPTOR, IMPACTO_DISPLAY_FONT_SAMPLE);
  const check = document.fonts.check(IMPACTO_DISPLAY_FONT_DESCRIPTOR, IMPACTO_DISPLAY_FONT_SAMPLE);
  return { state: check ? "loaded" : "not-loaded", check };
}

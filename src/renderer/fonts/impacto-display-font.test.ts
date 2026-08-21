import { afterEach, expect, it, vi } from "vitest";
import {
  IMPACTO_DISPLAY_FONT_DESCRIPTOR,
  IMPACTO_DISPLAY_FONT_FAMILY,
  IMPACTO_DISPLAY_FONT_SAMPLE,
  loadImpactoDisplayFont,
} from "./impacto-display-font";

afterEach(() => vi.unstubAllGlobals());

it("carrega e confirma exclusivamente a fonte local do Impacto 01", async () => {
  const load = vi.fn().mockResolvedValue([]);
  const check = vi.fn().mockReturnValue(true);
  vi.stubGlobal("document", { fonts: { load, check } });

  await expect(loadImpactoDisplayFont()).resolves.toEqual({ state: "loaded", check: true });
  expect(IMPACTO_DISPLAY_FONT_FAMILY).toBe("ResgateMinhaFonte");
  expect(load).toHaveBeenCalledWith(IMPACTO_DISPLAY_FONT_DESCRIPTOR, IMPACTO_DISPLAY_FONT_SAMPLE);
  expect(check).toHaveBeenCalledWith(IMPACTO_DISPLAY_FONT_DESCRIPTOR, IMPACTO_DISPLAY_FONT_SAMPLE);
});

it("inclui os caracteres acentuados na amostra validada pelo navegador", () => {
  for (const character of ["Á", "Ã", "Ç", "É", "Í", "Ó", "Ú", "À"]) {
    expect(IMPACTO_DISPLAY_FONT_SAMPLE).toContain(character);
  }
});

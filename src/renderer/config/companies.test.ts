import { describe, expect, it } from "vitest";
import { getDefaultAssets } from "@/renderer/assets/default-assets";
import {
  isSpecialtyAvailable,
  normalizeSpecialty,
  specialtyOptions,
  type CompanyId,
  type SpecialtyId,
} from "./companies";

const mappings: Array<[CompanyId, SpecialtyId, string]> = [
  ["resgate116", "leve", "/assets/backgrounds/leve resgate.png"],
  ["resgate116", "pranchaToco", "/assets/backgrounds/prancha toco resgate.png"],
  ["resgate116", "carreta", "/assets/backgrounds/carreta resgate.png"],
  ["resgate116", "lanca", "/assets/backgrounds/lança resgate.png"],
  ["autoElite", "leve", "/assets/backgrounds/leve auto elite.png"],
  ["autoElite", "carreta", "/assets/backgrounds/carrega auto elite.png"],
  ["autoElite", "lanca", "/assets/backgrounds/lança auto elite.png"],
];

describe("configuração de empresas e especialidades", () => {
  it.each(mappings)("mapeia %s / %s para o PNG real", (companyId, specialtyId, background) => {
    expect(getDefaultAssets(companyId, specialtyId)).toEqual({ background });
  });

  it("oferece Prancha Toco somente para a Resgate 116", () => {
    expect(specialtyOptions("resgate116").map(({ id }) => id)).toEqual(["leve", "pranchaToco", "carreta", "lanca"]);
    expect(specialtyOptions("autoElite").map(({ id }) => id)).toEqual(["leve", "carreta", "lanca"]);
    expect(isSpecialtyAvailable("autoElite", "pranchaToco")).toBe(false);
  });

  it("normaliza uma especialidade incompatível ao trocar de empresa", () => {
    expect(normalizeSpecialty("autoElite", "pranchaToco")).toBe("leve");
    expect(normalizeSpecialty("autoElite", "carreta")).toBe("carreta");
  });
});

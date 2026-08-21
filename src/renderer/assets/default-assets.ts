import { getSpecialtyConfig, type CompanyId, type SpecialtyId } from "@/renderer/config/companies";
import type { ResolvedAssets } from "@/renderer/types/artwork";

export function getDefaultAssets(companyId: CompanyId, specialtyId: SpecialtyId): ResolvedAssets {
  return {
    background: getSpecialtyConfig(companyId, specialtyId).backgroundAsset,
  };
}

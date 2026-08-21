export const COMPANY_IDS = ["resgate116", "autoElite"] as const;
export const SPECIALTY_IDS = ["leve", "pranchaToco", "carreta", "lanca"] as const;

export type CompanyId = (typeof COMPANY_IDS)[number];
export type SpecialtyId = (typeof SPECIALTY_IDS)[number];

export interface SourceStrip {
  y: number;
  height: number;
}

export interface WhatsappLayoutConfig {
  heroCropHeight: number;
  origin: SourceStrip;
  destination: SourceStrip;
  forecast: SourceStrip;
  footerSourceY: number;
  vacancyPanel: { x: number; width: number };
}

export interface SpecialtyConfig {
  id: SpecialtyId;
  label: string;
  backgroundAsset: string;
  whatsappLayout: WhatsappLayoutConfig;
}

export interface CompanyConfig {
  id: CompanyId;
  label: string;
  specialties: readonly SpecialtyConfig[];
}

export const COMPANIES: Record<CompanyId, CompanyConfig> = {
  resgate116: {
    id: "resgate116",
    label: "Resgate 116",
    specialties: [
      {
        id: "leve", label: "Leve", backgroundAsset: "/assets/backgrounds/leve resgate.png",
        whatsappLayout: {
          heroCropHeight: 940,
          origin: { y: 940, height: 142 }, destination: { y: 1086, height: 142 }, forecast: { y: 1232, height: 142 },
          footerSourceY: 1374, vacancyPanel: { x: 88, width: 410 },
        },
      },
      {
        id: "pranchaToco", label: "Prancha Toco", backgroundAsset: "/assets/backgrounds/prancha toco resgate.png",
        whatsappLayout: {
          heroCropHeight: 956,
          origin: { y: 956, height: 140 }, destination: { y: 1100, height: 140 }, forecast: { y: 1244, height: 142 },
          footerSourceY: 1386, vacancyPanel: { x: 126, width: 315 },
        },
      },
      {
        id: "carreta", label: "Carreta", backgroundAsset: "/assets/backgrounds/carreta resgate.png",
        whatsappLayout: {
          heroCropHeight: 1042,
          origin: { y: 1042, height: 142 }, destination: { y: 1186, height: 138 }, forecast: { y: 1324, height: 128 },
          footerSourceY: 1452, vacancyPanel: { x: 138, width: 302 },
        },
      },
      {
        id: "lanca", label: "Lança", backgroundAsset: "/assets/backgrounds/lança resgate.png",
        whatsappLayout: {
          heroCropHeight: 1046,
          origin: { y: 1046, height: 142 }, destination: { y: 1188, height: 140 }, forecast: { y: 1328, height: 132 },
          footerSourceY: 1460, vacancyPanel: { x: 130, width: 295 },
        },
      },
    ],
  },
  autoElite: {
    id: "autoElite",
    label: "Auto Elite",
    specialties: [
      {
        id: "leve", label: "Leve", backgroundAsset: "/assets/backgrounds/leve auto elite.png",
        whatsappLayout: {
          heroCropHeight: 1004,
          origin: { y: 1004, height: 142 }, destination: { y: 1146, height: 138 }, forecast: { y: 1284, height: 122 },
          footerSourceY: 1406, vacancyPanel: { x: 78, width: 357 },
        },
      },
      // O arquivo entregue usa "carrega" no nome. O ID de domínio permanece "carreta".
      {
        id: "carreta", label: "Carreta", backgroundAsset: "/assets/backgrounds/carrega auto elite.png",
        whatsappLayout: {
          heroCropHeight: 1048,
          origin: { y: 1048, height: 138 }, destination: { y: 1188, height: 136 }, forecast: { y: 1326, height: 130 },
          footerSourceY: 1456, vacancyPanel: { x: 136, width: 300 },
        },
      },
      {
        id: "lanca", label: "Lança", backgroundAsset: "/assets/backgrounds/lança auto elite.png",
        whatsappLayout: {
          heroCropHeight: 1032,
          origin: { y: 1032, height: 138 }, destination: { y: 1172, height: 138 }, forecast: { y: 1310, height: 128 },
          footerSourceY: 1438, vacancyPanel: { x: 100, width: 340 },
        },
      },
    ],
  },
};

export function companyOptions(): CompanyConfig[] {
  return COMPANY_IDS.map((id) => COMPANIES[id]);
}

export function specialtyOptions(companyId: CompanyId): readonly SpecialtyConfig[] {
  return COMPANIES[companyId].specialties;
}

export function isSpecialtyAvailable(companyId: CompanyId, specialtyId: SpecialtyId): boolean {
  return specialtyOptions(companyId).some((specialty) => specialty.id === specialtyId);
}

export function normalizeSpecialty(companyId: CompanyId, specialtyId: SpecialtyId): SpecialtyId {
  if (isSpecialtyAvailable(companyId, specialtyId)) return specialtyId;
  return specialtyOptions(companyId)[0].id;
}

export function getSpecialtyConfig(companyId: CompanyId, specialtyId: SpecialtyId): SpecialtyConfig {
  const normalized = normalizeSpecialty(companyId, specialtyId);
  return specialtyOptions(companyId).find((specialty) => specialty.id === normalized)!;
}

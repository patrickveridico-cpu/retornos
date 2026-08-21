import type { CompanyId, SpecialtyId } from "@/renderer/config/companies";

export type ForecastMode = "time" | "date-time";

export interface ArtworkData {
  cityOrigin: string;
  stateOrigin: string;
  cityDestination: string;
  stateDestination: string;
  forecastMode: ForecastMode;
  date: string;
  time: string;
  vacancies: number;
  showVacancies: boolean;
  companyId: CompanyId;
  specialtyId: SpecialtyId;
}

export interface ResolvedAssets {
  [key: string]: string;
}

export interface ForecastParts {
  date?: string;
  connector: "ÀS";
  time: string;
}

export function formatForecastParts(data: ArtworkData): ForecastParts {
  const time = data.time || "--:--";
  if (data.forecastMode === "time" || !data.date) return { connector: "ÀS", time };

  const [year, month, day] = data.date.split("-");
  const date = day && month && year ? `${day}/${month}` : data.date;
  return { date, connector: "ÀS", time };
}

export function formatForecast(data: ArtworkData): string {
  const parts = formatForecastParts(data);
  return [parts.date, parts.connector, parts.time].filter(Boolean).join(" ");
}

export function vacancyLabel(vacancies: number): "VAGA" | "VAGAS" {
  return vacancies === 1 ? "VAGA" : "VAGAS";
}

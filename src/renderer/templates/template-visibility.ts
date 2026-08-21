import type { ArtworkTemplate } from "@/renderer/schema/template-schema";

export const VACANCY_TEXT_LAYER_IDS = ["vacancies", "vacancy-label"] as const;

export function applyVacancyVisibility(template: ArtworkTemplate, showVacancies: boolean): ArtworkTemplate {
  if (showVacancies) return template;
  return {
    ...template,
    layers: template.layers.filter((layer) => !VACANCY_TEXT_LAYER_IDS.includes(
      layer.id as (typeof VACANCY_TEXT_LAYER_IDS)[number],
    )),
  };
}

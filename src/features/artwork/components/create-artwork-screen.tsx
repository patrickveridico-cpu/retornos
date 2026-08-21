"use client";

import Image from "next/image";
import { useState } from "react";
import { ArtworkPreview } from "./artwork-preview";
import { Field, Input, Select } from "./field";
import {
  companyOptions,
  normalizeSpecialty,
  specialtyOptions,
  type CompanyId,
  type SpecialtyId,
} from "@/renderer/config/companies";
import type { ArtworkData, ForecastMode } from "@/renderer/types/artwork";

const FIT_TESTS = [
  { city: "MAFRA", state: "SC" },
  { city: "CUNHA PORÃ", state: "SC" },
  { city: "BALNEÁRIO CAMBORIÚ", state: "SC" },
  { city: "SÃO JOSÉ DO RIO PRETO", state: "SP" },
];

const FUTURE_APP_LOGO = "/assets/brand/app-logo.png";

const initialData: ArtworkData = {
  cityOrigin: "MAFRA",
  stateOrigin: "SC",
  cityDestination: "CURITIBA",
  stateDestination: "PR",
  forecastMode: "date-time",
  date: "2026-08-14",
  time: "12:00",
  vacancies: 2,
  showVacancies: true,
  companyId: "resgate116",
  specialtyId: "leve",
};

export function CreateArtworkScreen() {
  const [data, setData] = useState<ArtworkData>(initialData);
  const update = <K extends keyof ArtworkData>(key: K, value: ArtworkData[K]) => {
    setData((current) => ({ ...current, [key]: value }));
  };
  const updateCompany = (companyId: CompanyId) => {
    setData((current) => ({
      ...current,
      companyId,
      specialtyId: normalizeSpecialty(companyId, current.specialtyId),
    }));
  };

  return (
    <main className="app-shell" data-company={data.companyId}>
      <div className="ambient-backdrop" aria-hidden="true">
        <span className="ambient-lights">
          <i className="ambient-light ambient-light-a" />
          <i className="ambient-light ambient-light-b" />
          <i className="ambient-light ambient-light-c" />
        </span>
        <span className="moving-beams"><i /><i /><i /></span>
        <span className="route-lines"><i className="route-node" /></span>
        <span className="road-dashes" />
        <span className="light-particles" />
      </div>
      <header className="app-header">
        <div className="app-logo-lockup">
          <span className="logo-glow logo-glow-primary" aria-hidden="true" />
          <span className="logo-glow logo-glow-core" aria-hidden="true" />
          <Image
            className="app-logo"
            src={FUTURE_APP_LOGO}
            alt="RETO"
            width={1536}
            height={1024}
            sizes="(max-width: 560px) 118px, (max-width: 1050px) 142px, 168px"
            preload
          />
        </div>
        <div className="header-badge"><span /> Assets oficiais carregados</div>
      </header>

      <div className="workspace-grid">
        <section className="form-card" aria-label="Dados do retorno">
          <div className="section-intro">
            <span className="step-number">01</span>
            <div>
              <span className="eyebrow">DADOS DA ROTA</span>
              <h2>Configure a viagem</h2>
              <p>A arte à direita acompanha cada alteração.</p>
            </div>
          </div>

          <div className="two-column-fields company-specialty-fields">
            <Field label="Empresa">
              <Select aria-label="Empresa" value={data.companyId} onChange={(event) => updateCompany(event.target.value as CompanyId)}>
                {companyOptions().map((company) => <option key={company.id} value={company.id}>{company.label}</option>)}
              </Select>
            </Field>
            <Field label="Especialidade">
              <Select aria-label="Especialidade" value={data.specialtyId} onChange={(event) => update("specialtyId", event.target.value as SpecialtyId)}>
                {specialtyOptions(data.companyId).map((specialty) => <option key={specialty.id} value={specialty.id}>{specialty.label}</option>)}
              </Select>
            </Field>
          </div>

          <fieldset>
            <legend>Saindo de</legend>
            <div className="city-grid">
              <Field label="Cidade">
                <Input aria-label="Cidade de origem" value={data.cityOrigin} maxLength={60} onChange={(event) => update("cityOrigin", event.target.value)} />
              </Field>
              <Field label="UF">
                <Input aria-label="UF de origem" value={data.stateOrigin} maxLength={2} onChange={(event) => update("stateOrigin", event.target.value.toUpperCase())} />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend>Com destino a</legend>
            <div className="city-grid">
              <Field label="Cidade">
                <Input aria-label="Cidade de destino" value={data.cityDestination} maxLength={60} onChange={(event) => update("cityDestination", event.target.value)} />
              </Field>
              <Field label="UF">
                <Input aria-label="UF de destino" value={data.stateDestination} maxLength={2} onChange={(event) => update("stateDestination", event.target.value.toUpperCase())} />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend>Previsão de saída</legend>
            <div className="mode-switch" role="group" aria-label="Formato da previsão">
              {(["time", "date-time"] as ForecastMode[]).map((mode) => (
                <button key={mode} type="button" className={data.forecastMode === mode ? "active" : ""} onClick={() => update("forecastMode", mode)}>
                  {mode === "time" ? "Somente horário" : "Data + horário"}
                </button>
              ))}
            </div>
            <div className={data.forecastMode === "date-time" ? "date-grid" : "date-grid time-only"}>
              {data.forecastMode === "date-time" ? (
                <Field label="Data"><Input aria-label="Data de saída" type="date" value={data.date} onChange={(event) => update("date", event.target.value)} /></Field>
              ) : null}
              <Field label="Horário"><Input aria-label="Horário de saída" type="time" value={data.time} onChange={(event) => update("time", event.target.value)} /></Field>
            </div>
          </fieldset>

          <div className="vacancy-fields">
            <Field label="Vagas" hint={data.vacancies === 1 ? "1 VAGA" : `${data.vacancies} VAGAS`}>
              <Input aria-label="Número de vagas" type="number" min={0} max={99} value={data.vacancies} onChange={(event) => update("vacancies", Math.max(0, Number.parseInt(event.target.value || "0", 10)))} />
            </Field>
            <label className="vacancy-visibility">
              <input type="checkbox" checked={data.showVacancies} onChange={(event) => update("showVacancies", event.target.checked)} />
              <span><strong>Exibir vagas</strong><small>Oculta apenas o número e VAGA/VAGAS.</small></span>
            </label>
          </div>

          <div className="fit-tests">
            <div>
              <span className="eyebrow">TESTES DE ENCAIXE</span>
              <p>Troque a origem por um dos cenários obrigatórios.</p>
            </div>
            <div className="test-chips">
              {FIT_TESTS.map((test) => (
                <button
                  key={test.city}
                  type="button"
                  className={data.cityOrigin === test.city ? "active" : ""}
                  onClick={() => setData((current) => ({ ...current, cityOrigin: test.city, stateOrigin: test.state }))}
                >
                  {test.city} / {test.state}
                </button>
              ))}
            </div>
          </div>
        </section>

        <ArtworkPreview data={data} />
      </div>
      <footer className="app-footer">Developed by <strong>Patrick Almeida</strong></footer>
    </main>
  );
}

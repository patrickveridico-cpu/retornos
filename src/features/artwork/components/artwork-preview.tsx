"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { ArtworkCanvasHandle } from "@/renderer/components/artwork-canvas";
import { ArtworkCanvas } from "@/renderer/components/artwork-canvas";
import { getDefaultAssets } from "@/renderer/assets/default-assets";
import {
  IMPACTO_DISPLAY_FONT_FAMILY,
  type ImpactoFontStatus,
} from "@/renderer/fonts/impacto-display-font";
import { impacto01Template } from "@/renderer/templates/impacto-01";
import { resolveImpacto01WhatsappTemplate } from "@/renderer/templates/impacto-01-whatsapp";
import { applyVacancyVisibility } from "@/renderer/templates/template-visibility";
import type { ArtworkData } from "@/renderer/types/artwork";
import {
  MAX_EDITABLE_SCALE,
  MIN_EDITABLE_SCALE,
  resetEditableElement,
  scaleEditableElement,
  type EditableElementId,
  type EditableState,
} from "@/renderer/editing/editable-layout";
import {
  editingContextKey,
  editingStateForContext,
  updateEditingContext,
  type ArtworkFormat,
  type EditingStatesByContext,
} from "@/renderer/editing/editing-context";

interface ArtworkPreviewProps {
  data: ArtworkData;
}

export function ArtworkPreview({ data }: ArtworkPreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<ArtworkCanvasHandle>(null);
  const [scale, setScale] = useState(0.36);
  const [ready, setReady] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");
  const [fontStatus, setFontStatus] = useState<ImpactoFontStatus>({ state: "checking", check: false });
  const [showSafeArea, setShowSafeArea] = useState(process.env.NODE_ENV === "development");
  const [format, setFormat] = useState<ArtworkFormat>("story");
  const [editingStates, setEditingStates] = useState<EditingStatesByContext>({});
  const [selectedElement, setSelectedElement] = useState<EditableElementId | null>(null);
  const assets = useMemo(() => getDefaultAssets(data.companyId, data.specialtyId), [data.companyId, data.specialtyId]);
  const baseTemplate = format === "story"
    ? impacto01Template
    : resolveImpacto01WhatsappTemplate(data.companyId, data.specialtyId);
  const template = useMemo(
    () => applyVacancyVisibility(baseTemplate, data.showVacancies),
    [baseTemplate, data.showVacancies],
  );
  const contextKey = editingContextKey(data.companyId, data.specialtyId, format);
  const editingState = editingStateForContext(editingStates, contextKey);
  const setEditingState = useCallback<Dispatch<SetStateAction<EditableState>>>((update) => {
    setEditingStates((current) => updateEditingContext(current, contextKey, update));
  }, [contextKey]);

  const activeSelectedElement = !data.showVacancies && selectedElement === "vacancies" ? null : selectedElement;

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const updateScale = () => {
      const availableWidth = Math.max(260, viewport.clientWidth - 32);
      const availableHeight = Math.min(760, Math.max(520, window.innerHeight - 190));
      setScale(Math.min(availableWidth / template.canvas.width, availableHeight / template.canvas.height));
    };
    const observer = new ResizeObserver(updateScale);
    observer.observe(viewport);
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [template]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvasShell = viewportRef.current?.querySelector<HTMLElement>(".canvas-shell");
    canvasShell?.animate(
      [
        { opacity: 0.92, transform: "scale(0.995)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [data, format]);

  const downloadPng = useCallback(async () => {
    if (!canvasRef.current?.isReady()) return;
    setExporting(true);
    setMessage("");
    try {
      const dataUrl = await canvasRef.current.exportPng();
      const anchor = document.createElement("a");
      anchor.download = `retorno-${format}-${data.cityOrigin || "origem"}-${data.cityDestination || "destino"}.png`
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9.-]+/g, "-").toLowerCase();
      anchor.href = dataUrl;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setMessage(`PNG ${template.canvas.width} × ${template.canvas.height} gerado com sucesso.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível exportar a arte.");
    } finally {
      setExporting(false);
    }
  }, [data, format, template.canvas.height, template.canvas.width]);

  const safe = template.canvas.safeArea;
  return (
    <section className="preview-card" aria-label="Prévia da arte">
      <div className="preview-toolbar">
        <div>
          <span className="eyebrow">PRÉVIA EM TEMPO REAL</span>
          <h2>Impacto 01</h2>
          <p className="positioning-hint">Clique e arraste os textos. Use as setas para ajustar 1 px.</p>
        </div>
        <label className="safe-toggle">
          <input type="checkbox" checked={showSafeArea} onChange={(event) => setShowSafeArea(event.target.checked)} />
          Área segura
        </label>
      </div>

      <div className="format-switch" role="group" aria-label="Formato da arte">
        <button type="button" className={format === "story" ? "active" : ""} onClick={() => setFormat("story") }>
          Status / Story <small>1080 × 1920</small>
        </button>
        <button type="button" className={format === "whatsapp" ? "active" : ""} onClick={() => setFormat("whatsapp") }>
          WhatsApp / Compartilhar <small>1080 × 1350</small>
        </button>
      </div>

      <div ref={viewportRef} className="preview-viewport">
        <div className="canvas-shell" style={{ width: template.canvas.width * scale, height: template.canvas.height * scale }}>
          <ArtworkCanvas
            ref={canvasRef}
            template={template}
            data={data}
            assets={assets}
            scale={scale}
            editingState={editingState}
            selectedElement={activeSelectedElement}
            onEditingStateChange={setEditingState}
            onSelectedElementChange={setSelectedElement}
            onReadyChange={setReady}
            onFontStatusChange={setFontStatus}
          />
          {showSafeArea ? (
            <div
              className="safe-area-guide"
              aria-hidden="true"
              style={{
                left: safe.x * scale,
                top: safe.y * scale,
                width: safe.width * scale,
                height: safe.height * scale,
              }}
            />
          ) : null}
        </div>
      </div>

      {activeSelectedElement ? (
        <div className="element-size-controls" role="group" aria-label={`Tamanho de ${activeSelectedElement}`}>
          <span className="element-size-name">{activeSelectedElement === "vacancies" ? "Vagas" : activeSelectedElement}</span>
          <button
            type="button"
            aria-label="Diminuir tamanho"
            disabled={editingState[activeSelectedElement].scale <= MIN_EDITABLE_SCALE}
            onClick={() => setEditingState((current) => scaleEditableElement(current, activeSelectedElement, -0.02))}
          >−</button>
          <span>Tamanho <strong>{Math.round(editingState[activeSelectedElement].scale * 100)}%</strong></span>
          <button
            type="button"
            aria-label="Aumentar tamanho"
            disabled={editingState[activeSelectedElement].scale >= MAX_EDITABLE_SCALE}
            onClick={() => setEditingState((current) => scaleEditableElement(current, activeSelectedElement, 0.02))}
          >+</button>
          <button
            className="element-reset-button"
            type="button"
            onClick={() => setEditingState((current) => resetEditableElement(current, activeSelectedElement))}
          >Resetar</button>
          {editingState[activeSelectedElement].scale > 1 ? (
            <small>Confira a caixa amarela para evitar ultrapassar a moldura.</small>
          ) : null}
        </div>
      ) : null}

      {process.env.NODE_ENV === "development" ? (
        <aside className="font-diagnostic" aria-label="Diagnóstico temporário da fonte display">
          <div className="font-diagnostic-meta">
            <span>Família: <strong>{IMPACTO_DISPLAY_FONT_FAMILY}</strong></span>
            <span>document.fonts.check: <strong>{String(fontStatus.check)}</strong></span>
            <span>Estado: <strong>{fontStatus.state}</strong></span>
          </div>
          <div className="font-diagnostic-samples" aria-label="Comparação tipográfica A/B">
            <div className="font-diagnostic-sample is-resgate"><span>A</span>MAFRA CURITIBA RETORNANDO</div>
            <div className="font-diagnostic-sample is-arial"><span>B</span>MAFRA CURITIBA RETORNANDO</div>
            <div className="font-diagnostic-sample is-bahnschrift"><span>C</span>MAFRA CURITIBA RETORNANDO</div>
          </div>
        </aside>
      ) : null}

      <div className="export-row">
        <div className="export-meta">
          <span className={`status-dot ${ready ? "is-ready" : ""}`} />
          {ready ? "Pronta para exportar" : "Carregando assets…"}
          <small>Assets oficiais • PNG {template.canvas.width} × {template.canvas.height}</small>
        </div>
        <button className="download-button" type="button" disabled={!ready || exporting} onClick={downloadPng}>
          {exporting ? "Gerando…" : "Baixar PNG"}
        </button>
      </div>
      {message ? <p className="export-message" role="status">{message}</p> : null}
    </section>
  );
}

"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import Konva from "konva";
import { Layer, Rect, Stage } from "react-konva";
import type { ArtworkTemplate } from "@/renderer/schema/template-schema";
import type { ArtworkData, ResolvedAssets } from "@/renderer/types/artwork";
import { useAssetImages } from "@/renderer/hooks/use-asset-images";
import {
  applyEditableState,
  editableElementBounds,
  editableElementForLayer,
  editableElementTransformedBounds,
  EDITABLE_ELEMENT_IDS,
  moveEditableElement,
  nudgeEditableElement,
  scaleEditableElement,
  type EditableElementId,
  type EditableState,
  type NudgeKey,
} from "@/renderer/editing/editable-layout";
import { exportStageWithoutEditor } from "@/renderer/editing/export-stage";
import {
  IMPACTO_DISPLAY_FONT_DESCRIPTOR,
  IMPACTO_DISPLAY_FONT_SAMPLE,
  loadImpactoDisplayFont,
  type ImpactoFontStatus,
} from "@/renderer/fonts/impacto-display-font";
import { LayerRenderer } from "./layer-renderer";

export interface ArtworkCanvasHandle {
  exportPng: () => Promise<string>;
  isReady: () => boolean;
}

interface ArtworkCanvasProps {
  template: ArtworkTemplate;
  data: ArtworkData;
  assets: ResolvedAssets;
  scale: number;
  editingState: EditableState;
  selectedElement: EditableElementId | null;
  onEditingStateChange: Dispatch<SetStateAction<EditableState>>;
  onSelectedElementChange: (element: EditableElementId | null) => void;
  onReadyChange?: (ready: boolean) => void;
  onFontStatusChange?: (status: ImpactoFontStatus) => void;
}

export const ArtworkCanvas = forwardRef<ArtworkCanvasHandle, ArtworkCanvasProps>(function ArtworkCanvas(
  {
    template,
    data,
    assets,
    scale,
    editingState,
    selectedElement,
    onEditingStateChange,
    onSelectedElementChange,
    onReadyChange,
    onFontStatusChange,
  },
  ref,
) {
  const stageRef = useRef<Konva.Stage>(null);
  const editorLayerRef = useRef<Konva.Layer>(null);
  const { images, ready: imagesReady } = useAssetImages(assets);
  const [fontReady, setFontReady] = useState(false);
  const ready = imagesReady && fontReady;
  const positionedTemplate = useMemo(() => applyEditableState(template, editingState), [editingState, template]);
  const editorElements = useMemo(() => EDITABLE_ELEMENT_IDS.flatMap((id) => {
    const exists = template.layers.some((layer) => editableElementForLayer(layer.id) === id);
    return exists ? [{ id, bounds: editableElementBounds(template, id) }] : [];
  }), [template]);

  useEffect(() => {
    let active = true;
    setFontReady(false);
    onFontStatusChange?.({ state: "checking", check: false });
    void loadImpactoDisplayFont()
      .then((status) => {
        if (!active) return;
        setFontReady(status.check);
        onFontStatusChange?.(status);
      })
      .catch(() => {
        if (!active) return;
        setFontReady(false);
        onFontStatusChange?.({ state: "not-loaded", check: false });
      });
    return () => { active = false; };
  }, [onFontStatusChange]);

  useEffect(() => onReadyChange?.(ready), [onReadyChange, ready]);

  useEffect(() => {
    if (!selectedElement) return;
    const moveSelected = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        onEditingStateChange((current) => nudgeEditableElement(current, selectedElement, event.key as NudgeKey));
        return;
      }
      if (!["+", "=", "-", "_"].includes(event.key)) return;
      event.preventDefault();
      const step = event.shiftKey ? 0.05 : 0.02;
      const decrease = event.key === "-" || event.key === "_";
      onEditingStateChange((current) => scaleEditableElement(current, selectedElement, decrease ? -step : step));
    };
    window.addEventListener("keydown", moveSelected);
    return () => window.removeEventListener("keydown", moveSelected);
  }, [onEditingStateChange, selectedElement]);

  useImperativeHandle(ref, () => ({
    isReady: () => ready,
    exportPng: async () => {
      if (!ready || !stageRef.current) throw new Error("A arte ainda está carregando.");
      await document.fonts.load(IMPACTO_DISPLAY_FONT_DESCRIPTOR, IMPACTO_DISPLAY_FONT_SAMPLE);
      if (!document.fonts.check(IMPACTO_DISPLAY_FONT_DESCRIPTOR, IMPACTO_DISPLAY_FONT_SAMPLE)) {
        throw new Error("A fonte display da arte não foi carregada.");
      }
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (!editorLayerRef.current) throw new Error("Os controles de edição ainda não estão prontos.");
      return exportStageWithoutEditor(stageRef.current, editorLayerRef.current);
    },
  }), [ready]);

  return (
    <div style={{ width: template.canvas.width * scale, height: template.canvas.height * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <Stage
          ref={stageRef}
          width={template.canvas.width}
          height={template.canvas.height}
          onMouseDown={(event) => {
            if (event.target === event.target.getStage()) onSelectedElementChange(null);
          }}
          onTouchStart={(event) => {
            if (event.target === event.target.getStage()) onSelectedElementChange(null);
          }}
        >
          <Layer listening={false}>
            {fontReady ? positionedTemplate.layers.map((layer) => (
              <LayerRenderer key={layer.id} layer={layer} data={data} images={images} canvas={template.canvas} />
            )) : null}
          </Layer>
          <Layer ref={editorLayerRef} listening>
            {fontReady ? editorElements.map(({ id, bounds }) => {
              const transformedBounds = editableElementTransformedBounds(template, id, editingState[id]);
              const baseScaledX = bounds.x + (bounds.width - bounds.width * editingState[id].scale) / 2;
              const baseScaledY = bounds.y + (bounds.height - bounds.height * editingState[id].scale) / 2;
              return (
                <Rect
                key={id}
                {...transformedBounds}
                fill="rgba(255, 255, 255, 0.001)"
                stroke={selectedElement === id ? "#f5c518" : undefined}
                strokeWidth={4}
                dash={[16, 10]}
                draggable
                onMouseDown={() => onSelectedElementChange(id)}
                onTap={() => onSelectedElementChange(id)}
                onDragStart={() => onSelectedElementChange(id)}
                onDragMove={(event) => {
                  onEditingStateChange((current) => moveEditableElement(
                    current,
                    id,
                    Math.round(event.target.x() - baseScaledX),
                    Math.round(event.target.y() - baseScaledY),
                  ));
                }}
                onMouseEnter={(event) => {
                  const stage = event.target.getStage();
                  if (stage) stage.container().style.cursor = "move";
                }}
                onMouseLeave={(event) => {
                  const stage = event.target.getStage();
                  if (stage) stage.container().style.cursor = "default";
                }}
                />
              );
            }) : null}
          </Layer>
        </Stage>
      </div>
    </div>
  );
});

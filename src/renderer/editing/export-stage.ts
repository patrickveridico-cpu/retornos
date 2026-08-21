interface ExportStage {
  toDataURL: (config: { mimeType: "image/png"; pixelRatio: number }) => string;
}

interface EditorLayer {
  visible: (visible?: boolean) => unknown;
  draw: () => void;
}

export function exportStageWithoutEditor(stage: ExportStage, editorLayer: EditorLayer): string {
  const wasVisible = editorLayer.visible();
  editorLayer.visible(false);
  editorLayer.draw();
  try {
    return stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 });
  } finally {
    editorLayer.visible(Boolean(wasVisible));
    editorLayer.draw();
  }
}

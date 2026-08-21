"use client";

import { useEffect, useMemo, useState } from "react";
import type { ResolvedAssets } from "@/renderer/types/artwork";

export function useAssetImages(assets: ResolvedAssets) {
  const signature = useMemo(() => JSON.stringify(assets), [assets]);
  const [loaded, setLoaded] = useState<{
    signature: string;
    images: Record<string, HTMLImageElement>;
  }>({ signature: "", images: {} });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(assets);

    Promise.all(entries.map(([key, src]) => new Promise<[string, HTMLImageElement]>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve([key, image]);
      image.onerror = () => reject(new Error(`Não foi possível carregar o asset: ${src}`));
      image.src = src;
    })))
      .then((loaded) => {
        if (!cancelled) {
          setLoaded({ signature, images: Object.fromEntries(loaded) });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoaded({ signature: "", images: {} });
        }
      });

    return () => { cancelled = true; };
  }, [signature, assets]);

  return {
    images: loaded.signature === signature ? loaded.images : {},
    ready: loaded.signature === signature,
  };
}

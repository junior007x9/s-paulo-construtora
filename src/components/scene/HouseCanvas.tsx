"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import type { HouseModelKey } from "./HouseModels";
import type { HouseSceneProps } from "./HouseScene";

const LazyHouseScene = dynamic(() => import("./HouseScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#3b93e8]/30 border-t-[#f5a623]" />
        <span className="font-mono text-[11px] tracking-[0.2em] text-blue-200/75 uppercase">
          Carregando maquete 3D...
        </span>
      </div>
    </div>
  ),
});

const FALLBACK_IMAGES: Record<HouseModelKey, string> = {
  "diamante-250": "/images/casa-diamante-250.jpg",
  "terrea-200": "/images/casa-terrea-200.jpg",
  "ouro-100": "/images/casa-ouro-100.jpg",
};

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function HouseCanvas(props: HouseSceneProps & { eager?: boolean }) {
  const { eager = false, ...sceneProps } = props;
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(eager);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const testCanvas = document.createElement("canvas");
      const ctx =
        testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
      if (!ctx) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  useEffect(() => {
    if (eager || !hostRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
        }
      },
      { rootMargin: "220px" },
    );
    observer.observe(hostRef.current);
    return () => observer.disconnect();
  }, [eager]);

  const fallback = (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src={FALLBACK_IMAGES[sceneProps.model]}
        alt="Render ilustrativo da residência S.Paulo Construtora"
        className="h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07162e]/80 via-transparent to-transparent" />
      <span className="absolute right-4 bottom-4 rounded-full bg-[#07162e]/85 px-3 py-1 font-mono text-[10px] tracking-widest text-blue-100 uppercase">
        Prévia estática (WebGL indisponível)
      </span>
    </div>
  );

  return (
    <div ref={hostRef} className="relative h-full w-full">
      {!webglOk ? (
        fallback
      ) : inView ? (
        <CanvasErrorBoundary fallback={fallback}>
          <LazyHouseScene {...sceneProps} />
        </CanvasErrorBoundary>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span className="font-mono text-[11px] tracking-[0.2em] text-blue-200/60 uppercase">
            Preparando cena 3D...
          </span>
        </div>
      )}
    </div>
  );
}

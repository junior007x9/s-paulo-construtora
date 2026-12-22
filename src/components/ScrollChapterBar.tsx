"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { SITE_CHAPTERS } from "@/lib/showcase";
import { cn } from "@/lib/utils";

export function ScrollChapterBar() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const [activeId, setActiveId] = useState<string>("inicio");

  useEffect(() => {
    const ids = SITE_CHAPTERS.map((c) => c.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-30% 0px -45% 0px",
        threshold: [0.05, 0.2, 0.45],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current =
    SITE_CHAPTERS.find((c) => c.id === activeId) ?? SITE_CHAPTERS[0];

  return (
    <>
      {/* Razor-thin cinematic top scroll progress bar */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[#3b93e8] via-[#7cc0ff] to-[#f5a623]"
      />

      {/* Floating GTA-VI-style chapter dock (only on ultra-wide 2xl+ screens so it never overlaps 1280-1440px content) */}
      <aside
        aria-label="Capítulos da página"
        className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 2xl:flex 2xl:flex-col 2xl:items-end 2xl:gap-1.5"
      >
        <div className="mb-1 rounded-full border border-white/12 bg-[#061326]/82 px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.18em] text-[#f5a623] uppercase shadow-lg backdrop-blur-md">
          {current.code} · {current.label}
        </div>
        <div className="flex flex-col items-end gap-1 rounded-2xl border border-white/10 bg-[#061326]/72 p-1.5 backdrop-blur-md">
          {SITE_CHAPTERS.map((ch) => {
            const isActive = ch.id === activeId;
            return (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                title={`${ch.code} — ${ch.label}`}
                className={cn(
                  "group flex items-center gap-2 rounded-full px-1.5 py-1 transition-all",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-blue-200/55 hover:text-white",
                )}
              >
                <span className="max-w-0 overflow-hidden font-mono text-[9px] tracking-[0.14em] whitespace-nowrap uppercase opacity-0 transition-all group-hover:max-w-[96px] group-hover:opacity-100">
                  {ch.label}
                </span>
                <span
                  className={cn(
                    "block rounded-full transition-all",
                    isActive
                      ? "h-2 w-4 bg-[#f5a623]"
                      : "h-1.5 w-1.5 bg-blue-200/45 group-hover:bg-white",
                  )}
                />
              </a>
            );
          })}
        </div>
      </aside>
    </>
  );
}

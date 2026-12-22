"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Sparkles,
  Star,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import { HERO_CINEMA_MEDIA } from "@/lib/showcase";
import { FoundersHeroStage } from "./FoundersHeroStage";

export function HeroCinema() {
  const stageRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  // Layer 1: Camera push-in on full-bleed architectural twilight photography
  const mediaScale = useTransform(
    smooth,
    [0, 0.55, 1],
    prefersReduced ? [1, 1, 1] : [1.03, 1.15, 1.24],
  );
  const mediaY = useTransform(
    smooth,
    [0, 1],
    prefersReduced ? ["0%", "0%"] : ["0%", "-6%"],
  );
  const darkCurtainOpacity = useTransform(smooth, [0, 0.45, 0.85, 1], [0.42, 0.62, 0.82, 0.96]);

  // Architectural viewfinder frame expanding as user dives in
  const frameScale = useTransform(smooth, [0, 0.55], [1, 1.12]);
  const frameOpacity = useTransform(smooth, [0, 0.35, 0.6], [0.85, 0.45, 0]);

  // Act 1 (above the fold): fades up & clears smoothly on first scroll
  const act1Opacity = useTransform(smooth, [0, 0.28, 0.44], [1, 0.85, 0]);
  const act1Y = useTransform(
    smooth,
    [0, 0.44],
    prefersReduced ? [0, 0] : [0, -78],
  );
  const scrollCueOpacity = useTransform(smooth, [0, 0.14], [1, 0]);

  // Act 2 (mid-scroll GTA-style key-art manifesto reveal)
  const act2Opacity = useTransform(smooth, [0.36, 0.54, 0.86, 1], [0, 1, 1, 0.2]);
  const act2Scale = useTransform(
    smooth,
    [0.36, 0.56, 1],
    prefersReduced ? [1, 1, 1] : [0.92, 1, 1.04],
  );
  const act2Y = useTransform(
    smooth,
    [0.36, 0.56, 1],
    prefersReduced ? [0, 0, 0] : [48, 0, -24],
  );

  // Staggered telemetry cards during Act 2
  const card1Y = useTransform(smooth, [0.44, 0.66], prefersReduced ? [0, 0] : [40, 0]);
  const card2Y = useTransform(smooth, [0.48, 0.7], prefersReduced ? [0, 0] : [56, 0]);
  const card3Y = useTransform(smooth, [0.52, 0.74], prefersReduced ? [0, 0] : [72, 0]);

  return (
    <section
      id="inicio"
      ref={stageRef}
      className="relative h-[185vh] bg-[#040b17] text-white sm:h-[225vh]"
    >
      {/* Sticky full-viewport cinema stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background full-bleed twilight residence / optional future video */}
        <motion.div
          style={{ scale: mediaScale, y: mediaY }}
          className="absolute inset-0 will-change-transform"
        >
          {HERO_CINEMA_MEDIA.videoUrl ? (
            <video
              src={HERO_CINEMA_MEDIA.videoUrl}
              poster={HERO_CINEMA_MEDIA.imageUrl}
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <img
              src={HERO_CINEMA_MEDIA.imageUrl}
              alt={HERO_CINEMA_MEDIA.alt}
              className="h-full w-full object-cover object-[68%_center] sm:object-center"
            />
          )}
        </motion.div>

        {/* Cinematic directional & depth gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040b17]/92 via-[#040b17]/58 to-[#040b17]/18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050d1c] via-transparent to-[#040b17]/55"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: darkCurtainOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#040b17]"
        />

        {/* Subtle blueprint architectural grid overlay */}
        <div
          aria-hidden="true"
          className="bg-blueprint-grid pointer-events-none absolute inset-0 opacity-30 mix-blend-screen"
        />

        {/* GTA-style expanding architectural camera frame */}
        <motion.div
          aria-hidden="true"
          style={{ scale: frameScale, opacity: frameOpacity }}
          className="pointer-events-none absolute inset-5 hidden sm:inset-8 lg:block"
        >
          <span className="absolute left-0 top-16 h-8 w-8 border-l-2 border-t-2 border-white/25" />
          <span className="absolute right-0 top-16 h-8 w-8 border-r-2 border-t-2 border-white/25" />
          <span className="absolute bottom-6 left-0 h-8 w-8 border-b-2 border-l-2 border-white/25" />
          <span className="absolute bottom-6 right-0 h-8 w-8 border-b-2 border-r-2 border-white/25" />
        </motion.div>

        {/* Top-right Teresina engineering telemetry */}
        <div className="pointer-events-none absolute right-6 top-24 z-10 hidden items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-blue-100/60 uppercase lg:flex">
          <span>05°05&apos;06&quot;S</span>
          <span className="h-px w-8 bg-blue-200/35" />
          <span>42°44&apos;21&quot;W</span>
          <span className="h-px w-8 bg-blue-200/35" />
          <span>TERESINA · PI</span>
        </div>

        {/* ACT 1: Immediate above-the-fold Hero with Founders Presentation Stage */}
        <motion.div
          style={{ opacity: act1Opacity, y: act1Y }}
          className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pt-20 pb-10 sm:px-8 lg:pt-16 lg:pb-0"
        >
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="inline-flex items-center gap-2 rounded-full border border-[#7cc0ff]/30 bg-[#061326]/75 px-3 py-1.5 font-mono text-[9.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-[#7cc0ff] uppercase backdrop-blur-md sm:px-3.5 sm:text-[10px] sm:tracking-[0.2em]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#f5a623]" />
                Teresina · PI · {COMPANY.experienceYears} anos de engenharia
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="mt-4 font-display text-[2.85rem] font-extrabold leading-[0.89] tracking-[-0.01em] text-white uppercase drop-shadow-[0_12px_35px_rgba(0,0,0,0.65)] sm:mt-5 sm:text-[4.5rem] lg:text-[5.2rem] xl:text-[5.6rem]"
              >
                Construindo{" "}
                <span className="bg-gradient-to-r from-[#7cc0ff] via-[#b8ddff] to-white bg-clip-text text-transparent">
                  sonhos
                </span>
                <br />
                com segurança.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16 }}
                className="mt-4 max-w-xl text-sm leading-relaxed text-blue-100/85 sm:mt-5 sm:text-base"
              >
                {COMPANY.heroSubtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24 }}
                className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3"
              >
                <Link
                  href="#orcamento"
                  className="inline-flex items-center gap-2 rounded-full bg-[#d97f12] px-5 py-3 text-xs font-bold text-white shadow-[0_12px_32px_rgba(217,127,18,0.38)] transition hover:bg-[#ea8f1f] sm:px-6 sm:py-3.5 sm:text-sm"
                >
                  Solicitar orçamento
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#panorama"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#061326]/70 px-4 py-3 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#7cc0ff]/60 hover:bg-white/10 sm:px-5 sm:py-3.5 sm:text-sm"
                >
                  <Compass className="h-4 w-4 text-[#f5a623]" />
                  Panorama Interativo
                </Link>
                <Link
                  href="#maquete"
                  className="hidden items-center gap-2 rounded-full border border-white/18 bg-white/5 px-5 py-3.5 text-sm font-medium text-blue-100 backdrop-blur-md transition hover:border-white/35 hover:text-white sm:inline-flex"
                >
                  <Sparkles className="h-4 w-4 text-[#7cc0ff]" />
                  Maquete 3D
                </Link>
              </motion.div>

              {/* Trust metrics strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.34 }}
                className="mt-5 hidden max-w-md grid-cols-3 gap-4 border-t border-white/15 pt-4 sm:grid lg:mt-7"
              >
                <div>
                  <p className="text-[11px] text-blue-200/70">Experiência</p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {COMPANY.experienceYears} anos
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-blue-200/70">
                    Google ({COMPANY.rating.count} aval.)
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {COMPANY.rating.score}
                    <Star className="h-4 w-4 fill-[#f5a623] text-[#f5a623]" />
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-blue-200/70">Instagram</p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    4,9k+
                  </p>
                </div>
              </motion.div>

              {/* In-flow scroll cue — never overlaps metrics or founder cards on any viewport height */}
              <motion.div
                style={{ opacity: scrollCueOpacity }}
                className="pointer-events-none mt-5 hidden items-center gap-2.5 lg:inline-flex"
              >
                <motion.span
                  animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#061326]/70 text-[#f5a623] backdrop-blur-md"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </motion.span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.22em] text-blue-100/70 uppercase">
                  Role para explorar a arquitetura
                </span>
              </motion.div>
            </div>

            {/* Right column: Immediate Cinematic Presentation of the Founders */}
            <div className="lg:col-span-5">
              <FoundersHeroStage scrollProgress={smooth} />
            </div>
          </div>
        </motion.div>

        {/* ACT 2: GTA VI Scroll-Scrubbed Cinema Manifesto Overlay */}
        <motion.div
          style={{ opacity: act2Opacity, scale: act2Scale, y: act2Y }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5 text-center sm:px-8"
        >
          <img
            src="/images/logo-oficial-light.png"
            alt="S.Paulo Construtora"
            width={899}
            height={851}
            className="h-24 w-auto object-contain drop-shadow-[0_12px_36px_rgba(0,0,0,0.75)] sm:h-32"
          />
          <p className="mt-5 font-mono text-[11px] font-semibold tracking-[0.28em] text-[#f5a623] uppercase">
            Engenharia · Alto Padrão · Teresina - PI
          </p>
          <h2 className="mt-2 max-w-4xl font-display text-4xl font-extrabold leading-[0.9] text-white uppercase drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] sm:text-6xl lg:text-7xl">
            Do primeiro traço às chaves na mão
          </h2>

          <div className="mt-8 grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-3">
            <motion.div
              style={{ y: card1Y }}
              className="rounded-2xl border border-white/14 bg-[#061326]/80 p-4 text-left backdrop-blur-md"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#7cc0ff] uppercase">
                01 · Panorama Interativo
              </p>
              <p className="mt-1 text-xs leading-relaxed text-blue-100/80">
                Navegue por dentro dos ambientes, dê zoom nos revestimentos e
                explore detalhes técnicos.
              </p>
            </motion.div>
            <motion.div
              style={{ y: card2Y }}
              className="rounded-2xl border border-white/14 bg-[#061326]/80 p-4 text-left backdrop-blur-md"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#f5a623] uppercase">
                02 · Maquete 3D Real
              </p>
              <p className="mt-1 text-xs leading-relaxed text-blue-100/80">
                Gire residências em 3D e alterne em tempo real entre projeto,
                estrutura e entrega.
              </p>
            </motion.div>
            <motion.div
              style={{ y: card3Y }}
              className="rounded-2xl border border-white/14 bg-[#061326]/80 p-4 text-left backdrop-blur-md"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-emerald-300 uppercase">
                03 · Financiamento Caixa
              </p>
              <p className="mt-1 text-xs leading-relaxed text-blue-100/80">
                Terreno + construção com acompanhamento do engenheiro
                responsável em cada etapa.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

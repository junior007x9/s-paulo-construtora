"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Award, CheckCircle2, ShieldCheck } from "lucide-react";
import { TEAM_LEADERS, type TeamLeaderProfile } from "@/lib/showcase";
import { cn } from "@/lib/utils";

function LeaderDossierCard({
  leader,
  reverse,
}: {
  leader: TeamLeaderProfile;
  reverse: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });

  const photoScale = useTransform(
    smooth,
    [0, 0.5, 1],
    prefersReduced ? [1, 1, 1] : [1.14, 1.02, 1.09],
  );
  const textY = useTransform(
    smooth,
    [0, 0.5, 1],
    prefersReduced ? [0, 0, 0] : [26, 0, -14],
  );

  const hasPortrait = Boolean(leader.photoUrl);

  return (
    <div
      ref={cardRef}
      className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-white/12 bg-[#07152b]/90 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8 lg:grid-cols-12 lg:gap-10"
    >
      {/* Portrait / Editorial Studio Frame */}
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-white/14 bg-[#040c1a] lg:col-span-5",
          reverse && "lg:order-2",
        )}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <motion.img
            src={leader.photoUrl ?? leader.fallbackBackdropUrl}
            alt={leader.name}
            style={{
              scale: photoScale,
              objectPosition: hasPortrait ? "54% 18%" : "50% 50%",
            }}
            className={cn(
              "h-full w-full object-cover will-change-transform",
              !hasPortrait && "opacity-55 saturate-75",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0",
              hasPortrait
                ? "bg-gradient-to-t from-[#040c1a]/90 via-transparent to-[#040c1a]/25"
                : "bg-gradient-to-t from-[#040c1a] via-[#061326]/65 to-[#061326]/55",
            )}
          />

          {/* Top dossier stamp */}
          <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[#f5a623]/45 bg-[#061326]/85 px-3 py-1 font-mono text-[9px] font-bold tracking-[0.2em] text-[#f5a623] uppercase backdrop-blur-md">
            <ShieldCheck className="h-3 w-3" />
            {leader.code}
          </div>

          {/* Center architectural emblem when awaiting official portrait photo */}
          {!hasPortrait ? (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className="rounded-2xl border border-white/15 bg-[#061326]/75 p-5 shadow-2xl backdrop-blur-md">
                <img
                  src="/images/logo-oficial-light.png"
                  alt=""
                  aria-hidden="true"
                  className="mx-auto h-20 w-auto object-contain opacity-95"
                />
                <p className="mt-3 font-mono text-[10px] font-bold tracking-[0.22em] text-[#7cc0ff] uppercase">
                  {leader.credentials}
                </p>
              </div>
            </div>
          ) : null}

          {/* Bottom name bar */}
          <div className="absolute inset-x-4 bottom-4">
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#7cc0ff] uppercase">
              {leader.role}
            </p>
            <h3 className="mt-1 font-display text-2xl font-extrabold leading-tight text-white uppercase sm:text-3xl">
              {leader.name}
            </h3>
          </div>
        </div>
      </div>

      {/* Dossier Details Column */}
      <motion.div
        style={{ y: textY }}
        className={cn("lg:col-span-7", reverse && "lg:order-1")}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#7cc0ff]/25 bg-[#10438f]/25 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[#7cc0ff]">
          <Award className="h-3.5 w-3.5 text-[#f5a623]" />
          {leader.credentials}
        </div>

        <blockquote className="mt-5 border-l-2 border-[#f5a623] pl-4 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
          &ldquo;{leader.quote}&rdquo;
        </blockquote>

        <p className="mt-4 text-sm leading-relaxed text-blue-100/80 sm:text-base">
          {leader.bio}
        </p>

        <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {leader.highlights.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-blue-50"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#f5a623]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

export function TeamSpotlight() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const marqueeX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ["0%", "0%"] : ["-12%", "12%"],
  );

  return (
    <section
      id="equipe"
      ref={sectionRef}
      className="relative scroll-mt-14 overflow-hidden bg-[#050d1c] bg-blueprint-grid py-24 text-white sm:py-32"
    >
      {/* Sweeping background lettering */}
      <motion.div
        aria-hidden="true"
        style={{ x: marqueeX }}
        className="pointer-events-none absolute top-14 left-0 select-none whitespace-nowrap font-display text-[10rem] font-extrabold leading-none text-white/[0.03] uppercase sm:text-[16rem]"
      >
        RESPONSABILIDADE TÉCNICA · S.PAULO CONSTRUTORA · ENGENHARIA CIVIL
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-semibold tracking-[0.22em] text-[#f5a623] uppercase">
            Capítulo 06 · Liderança &amp; Engenharia
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.92] text-white uppercase sm:text-6xl">
            Quem assina e acompanha cada etapa da sua obra
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-blue-100/75 sm:text-base">
            Segurança técnica, cálculo estrutural dedicado e atendimento direto
            com quem comanda o canteiro em Teresina.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          {TEAM_LEADERS.map((leader, idx) => (
            <LeaderDossierCard
              key={leader.id}
              leader={leader}
              reverse={idx % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

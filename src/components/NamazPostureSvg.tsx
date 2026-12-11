import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { GuideGender, PostureId } from '../data/namazGuideData';

interface NamazPostureSvgProps {
  posture: PostureId;
  gender: GuideGender;
  qiblaLabel: string;
  isAutoPlaying?: boolean;
  pace?: 'slow' | 'normal' | 'fast';
  stepKey?: string;
}

interface JointRig {
  pelvisX: number;
  pelvisY: number;
  kneeX: number;
  kneeY: number;
  ankleX: number;
  ankleY: number;
  toeX: number;
  toeY: number;
  shoulderX: number;
  shoulderY: number;
  headX: number;
  headY: number;
  elbowX: number;
  elbowY: number;
  handX: number;
  handY: number;
  fingerX: number;
  fingerY: number;
  torsoTopHalf: number;
  torsoBotHalf: number;
  headTiltDeg: number;
}

function getPoseRig(posture: PostureId, gender: GuideGender): JointRig {
  const isFemale = gender === 'female';

  switch (posture) {
    case 'niyet':
    case 'kavme':
      return {
        pelvisX: 196,
        pelvisY: 146,
        kneeX: 194,
        kneeY: 184,
        ankleX: 194,
        ankleY: 221,
        toeX: 177,
        toeY: 223,
        shoulderX: 196,
        shoulderY: 88,
        headX: 194,
        headY: 60,
        elbowX: 199,
        elbowY: 117,
        handX: 195,
        handY: 145,
        fingerX: 194,
        fingerY: 152,
        torsoTopHalf: isFemale ? 13 : 12,
        torsoBotHalf: isFemale ? 18 : 14,
        headTiltDeg: -4,
      };

    case 'tekbir':
    case 'kunut':
      return {
        pelvisX: 196,
        pelvisY: 146,
        kneeX: 194,
        kneeY: 184,
        ankleX: 194,
        ankleY: 221,
        toeX: 177,
        toeY: 223,
        shoulderX: 196,
        shoulderY: 88,
        headX: 194,
        headY: 60,
        elbowX: isFemale ? 174 : 172,
        elbowY: isFemale ? 102 : 98,
        handX: isFemale ? 168 : 172,
        handY: isFemale ? 80 : 62,
        fingerX: isFemale ? 166 : 172,
        fingerY: isFemale ? 71 : 51,
        torsoTopHalf: isFemale ? 13 : 12,
        torsoBotHalf: isFemale ? 18 : 14,
        headTiltDeg: -4,
      };

    case 'kiyam':
    case 'cenaze_kiyam':
      return {
        pelvisX: 196,
        pelvisY: 146,
        kneeX: 194,
        kneeY: 184,
        ankleX: 194,
        ankleY: 221,
        toeX: 177,
        toeY: 223,
        shoulderX: 196,
        shoulderY: 88,
        headX: 194,
        headY: 60,
        elbowX: isFemale ? 186 : 188,
        elbowY: isFemale ? 107 : 117,
        handX: 169,
        handY: isFemale ? 101 : 129,
        fingerX: 162,
        fingerY: isFemale ? 100 : 129,
        torsoTopHalf: isFemale ? 13 : 12,
        torsoBotHalf: isFemale ? 18 : 14,
        headTiltDeg: -12,
      };

    case 'ruku':
      return {
        pelvisX: 202,
        pelvisY: isFemale ? 142 : 144,
        kneeX: 196,
        kneeY: 184,
        ankleX: 194,
        ankleY: 221,
        toeX: 177,
        toeY: 223,
        shoulderX: isFemale ? 150 : 134,
        shoulderY: isFemale ? 108 : 140,
        headX: isFemale ? 131 : 109,
        headY: isFemale ? 98 : 142,
        elbowX: isFemale ? 168 : 162,
        elbowY: isFemale ? 142 : 162,
        handX: isFemale ? 190 : 191,
        handY: isFemale ? 176 : 181,
        fingerX: isFemale ? 193 : 195,
        fingerY: isFemale ? 182 : 186,
        torsoTopHalf: isFemale ? 13 : 12,
        torsoBotHalf: isFemale ? 17 : 14,
        headTiltDeg: isFemale ? -50 : -88,
      };

    case 'secde':
      return {
        pelvisX: isFemale ? 176 : 170,
        pelvisY: isFemale ? 186 : 166,
        kneeX: isFemale ? 162 : 166,
        kneeY: 220,
        ankleX: 210,
        ankleY: 220,
        toeX: 224,
        toeY: 222,
        shoulderX: isFemale ? 124 : 118,
        shoulderY: isFemale ? 196 : 184,
        headX: isFemale ? 92 : 89,
        headY: isFemale ? 209 : 207,
        elbowX: isFemale ? 128 : 125,
        elbowY: isFemale ? 218 : 201,
        handX: 103,
        handY: 221,
        fingerX: 93,
        fingerY: 221,
        torsoTopHalf: 12,
        torsoBotHalf: isFemale ? 15 : 13,
        headTiltDeg: -108,
      };

    case 'celse':
    case 'oturus':
    case 'selam_sag':
    case 'selam_sol':
      return {
        pelvisX: 190,
        pelvisY: 204,
        kneeX: 148,
        kneeY: 215,
        ankleX: 210,
        ankleY: 221,
        toeX: 224,
        toeY: 222,
        shoulderX: 188,
        shoulderY: 138,
        headX: 185,
        headY: 111,
        elbowX: 175,
        elbowY: 170,
        handX: 152,
        handY: 200,
        fingerX: posture === 'oturus' ? 138 : 144,
        fingerY: posture === 'oturus' ? 189 : 202,
        torsoTopHalf: isFemale ? 13 : 12,
        torsoBotHalf: isFemale ? 18 : 14,
        headTiltDeg: -8,
      };
  }
}

function getDemoFromPose(posture: PostureId): PostureId {
  switch (posture) {
    case 'tekbir':
    case 'kunut':
      return 'niyet';
    case 'ruku':
      return 'kiyam';
    case 'kavme':
      return 'ruku';
    case 'secde':
      return 'celse';
    case 'celse':
      return 'secde';
    default:
      return posture;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRig(a: JointRig, b: JointRig, t: number): JointRig {
  return {
    pelvisX: lerp(a.pelvisX, b.pelvisX, t),
    pelvisY: lerp(a.pelvisY, b.pelvisY, t),
    kneeX: lerp(a.kneeX, b.kneeX, t),
    kneeY: lerp(a.kneeY, b.kneeY, t),
    ankleX: lerp(a.ankleX, b.ankleX, t),
    ankleY: lerp(a.ankleY, b.ankleY, t),
    toeX: lerp(a.toeX, b.toeX, t),
    toeY: lerp(a.toeY, b.toeY, t),
    shoulderX: lerp(a.shoulderX, b.shoulderX, t),
    shoulderY: lerp(a.shoulderY, b.shoulderY, t),
    headX: lerp(a.headX, b.headX, t),
    headY: lerp(a.headY, b.headY, t),
    elbowX: lerp(a.elbowX, b.elbowX, t),
    elbowY: lerp(a.elbowY, b.elbowY, t),
    handX: lerp(a.handX, b.handX, t),
    handY: lerp(a.handY, b.handY, t),
    fingerX: lerp(a.fingerX, b.fingerX, t),
    fingerY: lerp(a.fingerY, b.fingerY, t),
    torsoTopHalf: lerp(a.torsoTopHalf, b.torsoTopHalf, t),
    torsoBotHalf: lerp(a.torsoBotHalf, b.torsoBotHalf, t),
    headTiltDeg: lerp(a.headTiltDeg, b.headTiltDeg, t),
  };
}

export function NamazPostureSvg({
  posture,
  gender,
  qiblaLabel,
  isAutoPlaying = false,
  pace = 'normal',
  stepKey,
}: NamazPostureSvgProps) {
  const isFemale = gender === 'female';
  const isSelam = posture === 'selam_sag' || posture === 'selam_sol';

  const targetRig = useMemo(
    () => getPoseRig(posture, gender),
    [posture, gender]
  );

  const [rig, setRig] = useState<JointRig>(targetRig);
  const [phaseTime, setPhaseTime] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const currentRigRef = useRef<JointRig>(targetRig);

  // Smooth anatomical transition from previous/entry pose into target posture
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      currentRigRef.current = targetRig;
      setRig(targetRig);
      return;
    }

    const fromPose =
      replayNonce > 0 ? getPoseRig(getDemoFromPose(posture), gender) : currentRigRef.current;
    const durationMs = pace === 'fast' ? 520 : pace === 'slow' ? 920 : 680;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / durationMs);
      const eased =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      const nextRig = lerpRig(fromPose, targetRig, eased);
      currentRigRef.current = nextRig;
      setRig(nextRig);

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetRig, pace, replayNonce, posture, gender]);

  // Continuous living animation loop (breathing, lantern sway, finger/hand micro-motion)
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const start = performance.now();
    let lastEmit = 0;

    const loop = (now: number) => {
      if (now - lastEmit >= 28) {
        setPhaseTime((now - start) / 1000);
        lastEmit = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Cyclic continuous motion cues inside specific postures
  const breathY = Math.sin(phaseTime * 2.2) * 1.3;
  const pulse01 = (Math.sin(phaseTime * 3.1) + 1) * 0.5;
  const lanternSwagDeg = Math.sin(phaseTime * 1.15) * 2.6;

  // Dynamic cyclic micro-gestures so each posture visibly demonstrates movement!
  let armLiftDeltaY = 0;
  let fingerRaiseDeltaY = 0;
  if (posture === 'tekbir' || posture === 'kunut') {
    // Gentle upward palm lift cycle demonstrating Takbir
    armLiftDeltaY = -Math.abs(Math.sin(phaseTime * 2.2)) * 4.5;
  } else if (posture === 'oturus') {
    // Shahadah index finger rhythmic raise cue
    fingerRaiseDeltaY = -Math.max(0, Math.sin(phaseTime * 1.9)) * 7;
  }

  const shY = rig.shoulderY + breathY;
  const headY = rig.headY + breathY * 0.9;
  const elbY = rig.elbowY + breathY * 0.7 + armLiftDeltaY * 0.45;
  const hndY = rig.handY + breathY * 0.4 + armLiftDeltaY;
  const fngY = rig.fingerY + breathY * 0.4 + armLiftDeltaY + fingerRaiseDeltaY;

  // Compute smooth body silhouette polygon
  const dx = rig.shoulderX - rig.pelvisX;
  const dy = shY - rig.pelvisY;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  const torsoPath = `M ${rig.shoulderX + nx * rig.torsoTopHalf} ${shY + ny * rig.torsoTopHalf} L ${rig.shoulderX - nx * rig.torsoTopHalf} ${shY - ny * rig.torsoTopHalf} L ${rig.pelvisX - nx * rig.torsoBotHalf} ${rig.pelvisY - ny * rig.torsoBotHalf} L ${rig.pelvisX + nx * rig.torsoBotHalf} ${rig.pelvisY + ny * rig.torsoBotHalf} Z`;

  const isStandingPose =
    posture === 'niyet' ||
    posture === 'tekbir' ||
    posture === 'kiyam' ||
    posture === 'kavme' ||
    posture === 'kunut' ||
    posture === 'cenaze_kiyam';

  const skinFill = '#E7B994';
  const skinStroke = '#9E6E4C';

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      {/* Top Status & Replay Posture Motion Trigger */}
      <div className="mb-1.5 flex w-full items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-accent-text">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              isAutoPlaying ? 'bg-accent animate-ping' : 'bg-gold'
            }`}
            aria-hidden="true"
          />
          <span className="font-mono-tabular uppercase tracking-wide">
            {posture.replace('_', ' · ')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setReplayNonce((n) => n + 1)}
          className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary transition-colors hover:border-accent-text hover:text-ink"
        >
          <RotateCw className="h-3 w-3 text-accent-text" aria-hidden="true" />
          <span>Hareketi Tekrarla</span>
        </button>
      </div>

      <svg
        viewBox="0 0 320 262"
        role="img"
        aria-label={posture}
        className="h-64 sm:h-72 w-full max-w-[360px] select-none overflow-visible"
      >
        <defs>
          <linearGradient id="seccadeBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--app-accent)" stopOpacity="0.28" />
            <stop offset="50%" stopColor="var(--app-gold)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--app-accent)" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="robeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--app-accent)" stopOpacity="0.92" />
            <stop offset="100%" stopColor="var(--app-accent-hover)" stopOpacity="0.98" />
          </linearGradient>
          <radialGradient id="mihrabHalo" cx="50%" cy="56%" r="54%">
            <stop
              offset="0%"
              stopColor={
                posture === 'secde' || posture === 'tekbir'
                  ? 'var(--app-gold)'
                  : 'var(--app-accent)'
              }
              stopOpacity={isAutoPlaying ? '0.22' : '0.12'}
            />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Mihrab Glow */}
        <circle
          cx="175"
          cy="142"
          r={96 + pulse01 * 5}
          fill="url(#mihrabHalo)"
        />

        {/* Mosque Mihrab Arch Backdrop */}
        <path
          d="M 54 226 L 54 102 Q 54 32 160 22 Q 266 32 266 102 L 266 226"
          fill="var(--app-surface)"
          fillOpacity="0.48"
          stroke="var(--app-border-strong)"
          strokeWidth="1.6"
        />
        <path
          d="M 64 226 L 64 106 Q 64 42 160 32 Q 256 42 256 106 L 256 226"
          fill="none"
          stroke="var(--app-gold)"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Gently Swaying Mosque Lantern (Kandil) */}
        <g transform={`translate(160, 22) rotate(${lanternSwagDeg})`}>
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="18"
            stroke="var(--app-gold)"
            strokeWidth="1.3"
          />
          <polygon
            points="-5,18 5,18 7,28 -7,28"
            fill="var(--app-gold)"
            fillOpacity="0.85"
            stroke="var(--app-gold-text)"
            strokeWidth="1"
          />
          <circle
            cx="0"
            cy="24"
            r={8 + pulse01 * 3}
            fill="var(--app-gold)"
            opacity={0.18 + pulse01 * 0.14}
          />
        </g>

        {/* Animated Qibla Kaaba Marker (Left) */}
        <g transform="translate(26, 48)">
          <motion.path
            d="M 28 0 L 8 0 M 13 -4 L 8 0 L 13 4"
            fill="none"
            stroke="var(--app-accent-text)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ x: [0, -3.5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <rect
            x="-6"
            y="-16"
            width="14"
            height="12"
            rx="2"
            fill="#1D1F21"
            stroke="var(--app-gold)"
            strokeWidth="1.1"
          />
          <line
            x1="-6"
            y1="-11.5"
            x2="8"
            y2="-11.5"
            stroke="var(--app-gold)"
            strokeWidth="1.6"
          />
          <text
            x="1"
            y="14"
            fontSize="9"
            fontWeight="700"
            fill="var(--app-accent-text)"
            textAnchor="middle"
          >
            {qiblaLabel}
          </text>
        </g>

        {/* Ornate Prayer Rug (Seccade) */}
        <rect
          x="34"
          y="224"
          width="252"
          height="12"
          rx="5"
          fill="url(#seccadeBody)"
          stroke="var(--app-accent)"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <line
          x1="46"
          y1="230"
          x2="274"
          y2="230"
          stroke="var(--app-gold)"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeDasharray="6 4"
        />
        {/* Rug Tassels */}
        <path
          d="M 30 227 L 34 227 M 30 230 L 34 230 M 30 233 L 34 233 M 286 227 L 290 227 M 286 230 L 290 230 M 286 233 L 290 233"
          stroke="var(--app-gold)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Animated Sajdah Target Spot */}
        <circle
          cx="86"
          cy="224"
          r={posture === 'secde' ? 9 + pulse01 * 5 : 4.5}
          fill="var(--app-gold)"
          opacity={posture === 'secde' ? 0.35 + pulse01 * 0.25 : 0.22}
        />
        <circle
          cx="86"
          cy="224"
          r="3.5"
          fill="var(--app-gold)"
          opacity={posture === 'secde' ? 1 : 0.65}
        />

        {/* Articulated Full-Body Figure */}
        <AnimatePresence mode="wait">
          {isSelam ? (
            <motion.g
              key={`selam-${posture}-${gender}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28 }}
            >
              <AnimatedSelamFigure
                isFemale={isFemale}
                direction={posture === 'selam_sag' ? 'right' : 'left'}
                breathY={breathY}
                skinFill={skinFill}
                skinStroke={skinStroke}
              />
            </motion.g>
          ) : (
            <g strokeLinecap="round" strokeLinejoin="round">
              {/* Animated Sightline from Eyes to Sajdah Medallion */}
              {(posture === 'kiyam' ||
                posture === 'cenaze_kiyam' ||
                posture === 'niyet' ||
                posture === 'kavme') && (
                <line
                  x1={rig.headX - 11}
                  y1={headY + 1}
                  x2="86"
                  y2="222"
                  stroke="var(--app-gold)"
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                  strokeDashoffset={-phaseTime * 14}
                  opacity={posture === 'kiyam' ? 0.72 : 0.38}
                />
              )}

              {/* Straight Spine Alignment Guide in Male Ruku */}
              {posture === 'ruku' && !isFemale && (
                <line
                  x1={rig.shoulderX - 10}
                  y1={shY - 15}
                  x2={rig.pelvisX + 8}
                  y2={rig.pelvisY - 15}
                  stroke="var(--app-gold)"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                  opacity="0.85"
                />
              )}

              {/* Back Leg & Foot (depth layer) */}
              <path
                d={`M ${rig.pelvisX + 5} ${rig.pelvisY} L ${rig.kneeX + 6} ${rig.kneeY} L ${rig.ankleX + 6} ${rig.ankleY}`}
                fill="none"
                stroke="var(--app-text-secondary)"
                strokeWidth="7.5"
                opacity="0.45"
              />

              {/* Primary Leg (Thigh + Calf) */}
              <path
                d={`M ${rig.pelvisX - 1} ${rig.pelvisY} L ${rig.kneeX} ${rig.kneeY} L ${rig.ankleX} ${rig.ankleY}`}
                fill="none"
                stroke="var(--app-text)"
                strokeWidth="9.5"
              />
              {/* Bare/Socked Foot */}
              <path
                d={`M ${rig.ankleX} ${rig.ankleY} L ${rig.toeX} ${rig.toeY}`}
                fill="none"
                stroke={skinFill}
                strokeWidth="6.5"
              />
              <path
                d={`M ${rig.ankleX} ${rig.ankleY} L ${rig.toeX} ${rig.toeY}`}
                fill="none"
                stroke={skinStroke}
                strokeWidth="1.5"
              />

              {/* Female Full Abaya Lower Skirt */}
              {isFemale && isStandingPose && (
                <path
                  d={`M ${rig.pelvisX - 17} ${rig.pelvisY - 4} L ${rig.pelvisX + 17} ${rig.pelvisY - 4} L ${rig.ankleX + 20} ${rig.ankleY - 3} L ${rig.ankleX - 20} ${rig.ankleY - 3} Z`}
                  fill="url(#robeGrad)"
                  stroke="var(--app-text)"
                  strokeWidth="2"
                />
              )}

              {/* Male Jubba Tunic Skirt when standing */}
              {!isFemale && isStandingPose && (
                <path
                  d={`M ${rig.pelvisX - 13} ${rig.pelvisY - 4} L ${rig.pelvisX + 13} ${rig.pelvisY - 4} L ${rig.kneeX + 14} ${rig.kneeY + 6} L ${rig.kneeX - 14} ${rig.kneeY + 6} Z`}
                  fill="url(#robeGrad)"
                  fillOpacity="0.88"
                  stroke="var(--app-text)"
                  strokeWidth="1.8"
                />
              )}

              {/* Articulated Torso Robe */}
              <path
                d={torsoPath}
                fill="url(#robeGrad)"
                stroke="var(--app-text)"
                strokeWidth="2.2"
              />

              {/* Head & Facial Profile */}
              <g
                transform={`translate(${rig.headX}, ${headY}) rotate(${rig.headTiltDeg})`}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="14"
                  fill={skinFill}
                  stroke={skinStroke}
                  strokeWidth="2"
                />
                {/* Subtle Nose & Eye facing Qibla Left */}
                <path
                  d="M -13 -1 L -16 2 L -13 4"
                  fill={skinFill}
                  stroke={skinStroke}
                  strokeWidth="1.5"
                />
                <circle cx="-8" cy="-3" r="1.4" fill="#2A211B" />

                {isFemale ? (
                  /* Graceful Full Hijab Drape */
                  <path
                    d="M -11 -8 Q 0 -20 15 -5 Q 20 18 15 41 L -6 34 Q -12 18 -10 4 Q -3 -1 -11 -8 Z"
                    fill="var(--app-accent)"
                    stroke="var(--app-text)"
                    strokeWidth="1.8"
                  />
                ) : (
                  <>
                    {/* Dignified Beard & Hairline */}
                    <path
                      d="M -12 6 Q -7 15 4 12 Q 9 8 11 0"
                      fill="#2F2620"
                      stroke="#2F2620"
                      strokeWidth="1.4"
                    />
                    {/* Prayer Cap (Takke) */}
                    <path
                      d="M -13 -6 Q 0 -20 13 -6 Z"
                      fill="var(--app-surface-alt)"
                      stroke="var(--app-gold)"
                      strokeWidth="1.8"
                    />
                  </>
                )}
              </g>

              {/* Articulated Arm Sleeve + Forearm */}
              <path
                d={`M ${rig.shoulderX + 2} ${shY + 4} L ${rig.elbowX} ${elbY}`}
                fill="none"
                stroke="var(--app-accent-hover)"
                strokeWidth="8"
              />
              <path
                d={`M ${rig.shoulderX + 2} ${shY + 4} L ${rig.elbowX} ${elbY}`}
                fill="none"
                stroke="var(--app-text)"
                strokeWidth="1.8"
              />
              <path
                d={`M ${rig.elbowX} ${elbY} L ${rig.handX} ${hndY}`}
                fill="none"
                stroke={isFemale ? 'var(--app-accent)' : skinFill}
                strokeWidth="6.4"
              />
              <path
                d={`M ${rig.elbowX} ${elbY} L ${rig.handX} ${hndY}`}
                fill="none"
                stroke="var(--app-text)"
                strokeWidth="1.6"
              />

              {/* Hand Palm & Raised Finger / Shahadah Cue */}
              <circle
                cx={rig.handX}
                cy={hndY}
                r="4.5"
                fill={skinFill}
                stroke={skinStroke}
                strokeWidth="1.4"
              />
              <path
                d={`M ${rig.handX} ${hndY} L ${rig.fingerX} ${fngY}`}
                fill="none"
                stroke={posture === 'oturus' ? 'var(--app-gold)' : skinStroke}
                strokeWidth={posture === 'oturus' ? '3.4' : '2.4'}
              />

              {/* Kinetic Golden Highlight Halos */}
              {(posture === 'tekbir' || posture === 'kunut') && (
                <circle
                  cx={rig.handX}
                  cy={hndY - 3}
                  r={8 + pulse01 * 5}
                  fill="var(--app-gold)"
                  fillOpacity={0.22 + pulse01 * 0.18}
                  stroke="var(--app-gold)"
                  strokeWidth="1.6"
                />
              )}

              {(posture === 'kiyam' || posture === 'cenaze_kiyam') && (
                <circle
                  cx={rig.handX}
                  cy={hndY}
                  r={6.5 + pulse01 * 2}
                  fill="var(--app-gold)"
                  fillOpacity="0.22"
                  stroke="var(--app-gold)"
                  strokeWidth="1.4"
                />
              )}

              {posture === 'ruku' && (
                <circle
                  cx={rig.handX}
                  cy={hndY}
                  r={6.5 + pulse01 * 2}
                  fill="var(--app-gold)"
                  fillOpacity="0.24"
                  stroke="var(--app-gold)"
                  strokeWidth="1.4"
                />
              )}

              {posture === 'secde' && (
                <circle
                  cx={rig.headX - 8}
                  cy={221}
                  r={5.5 + pulse01 * 3}
                  fill="var(--app-gold)"
                  fillOpacity="0.45"
                  stroke="var(--app-gold)"
                  strokeWidth="1.6"
                />
              )}

              {posture === 'oturus' && (
                <circle
                  cx={rig.fingerX}
                  cy={fngY}
                  r={5.5 + pulse01 * 4}
                  fill="var(--app-gold)"
                  fillOpacity={0.28 + pulse01 * 0.22}
                  stroke="var(--app-gold)"
                  strokeWidth="1.6"
                />
              )}
            </g>
          )}
        </AnimatePresence>

        {/* Ripple Wave on Step Change */}
        {stepKey && (
          <motion.circle
            key={`${stepKey}-${replayNonce}`}
            cx="172"
            cy="224"
            r="6"
            fill="none"
            stroke="var(--app-gold)"
            strokeWidth="1.8"
            initial={{ r: 8, opacity: 0.85 }}
            animate={{ r: 82, opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        )}
      </svg>
    </div>
  );
}

function AnimatedSelamFigure({
  isFemale,
  direction,
  breathY,
  skinFill,
  skinStroke,
}: {
  isFemale: boolean;
  direction: 'right' | 'left';
  breathY: number;
  skinFill: string;
  skinStroke: string;
}) {
  const cx = 160;
  const turnSign = direction === 'right' ? 1 : -1;

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Seated Knees & Shins */}
      <path
        d={`M ${cx - 38} 218 Q ${cx} 207 ${cx + 38} 218`}
        fill="none"
        stroke="var(--app-text)"
        strokeWidth="9.5"
      />
      {/* Robe Torso */}
      <path
        d={`M ${cx - 26} ${134 + breathY} Q ${cx} ${125 + breathY} ${cx + 26} ${134 + breathY} L ${cx + 31} 215 L ${cx - 31} 215 Z`}
        fill="url(#robeGrad)"
        stroke="var(--app-text)"
        strokeWidth="2.2"
      />
      {/* Hands Resting on Knees */}
      <circle
        cx={cx - 24}
        cy={202 + breathY * 0.4}
        r="5"
        fill={skinFill}
        stroke={skinStroke}
        strokeWidth="1.4"
      />
      <circle
        cx={cx + 24}
        cy={202 + breathY * 0.4}
        r="5"
        fill={skinFill}
        stroke={skinStroke}
        strokeWidth="1.4"
      />

      {/* Animated Turning Head */}
      <motion.g
        initial={{ x: 0 }}
        animate={{ x: [0, turnSign * 10, turnSign * 6, turnSign * 10] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle
          cx={cx}
          cy={106 + breathY}
          r="15"
          fill={skinFill}
          stroke={skinStroke}
          strokeWidth="2"
        />
        <circle cx={cx + turnSign * 6} cy={104 + breathY} r="1.5" fill="#2A211B" />

        {isFemale ? (
          <path
            d={`M ${cx - 17} ${103 + breathY} Q ${cx} ${83 + breathY} ${cx + 17} ${103 + breathY} Q ${cx + 24} ${130 + breathY} ${cx + 22} ${150 + breathY} L ${cx - 22} ${150 + breathY} Q ${cx - 24} ${128 + breathY} ${cx - 17} ${103 + breathY} Z`}
            fill="var(--app-accent)"
            stroke="var(--app-text)"
            strokeWidth="1.8"
          />
        ) : (
          <>
            <path
              d={`M ${cx - 11} ${114 + breathY} Q ${cx} ${123 + breathY} ${cx + 11} ${114 + breathY}`}
              fill="none"
              stroke="#2F2620"
              strokeWidth="4.5"
            />
            <path
              d={`M ${cx - 13} ${97 + breathY} Q ${cx} ${85 + breathY} ${cx + 13} ${97 + breathY} Z`}
              fill="var(--app-surface-alt)"
              stroke="var(--app-gold)"
              strokeWidth="1.8"
            />
          </>
        )}
      </motion.g>

      {/* Animated Golden Turn Arrow */}
      <motion.g
        animate={{
          opacity: [0.45, 1, 0.45],
          x: [0, turnSign * 5, 0],
        }}
        transition={{
          duration: 1.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <path
          d={`M ${cx + turnSign * 28} ${104 + breathY} Q ${cx + turnSign * 50} ${106 + breathY} ${cx + turnSign * 56} ${118 + breathY}`}
          fill="none"
          stroke="var(--app-gold)"
          strokeWidth="2.8"
        />
        <path
          d={`M ${cx + turnSign * 49} ${116 + breathY} L ${cx + turnSign * 56} ${119 + breathY} L ${cx + turnSign * 58} ${111 + breathY}`}
          fill="none"
          stroke="var(--app-gold)"
          strokeWidth="2.8"
        />
      </motion.g>
    </g>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export const DEFAULT_LOGO_SVG_PATH = '/imgs/logo-q.svg';

// Exact 4-segment cubic Bézier geometry for "?" and "Q" in viewBox 0 0 120 120
// Format: [startX, startY, ...4 * (cp1x, cp1y, cp2x, cp2y, endX, endY)] = 26 numbers
const QUESTION_POINTS: readonly number[] = [
  35, 43,
  35, 28, 46, 21, 60, 21,
  75, 21, 84, 30, 84, 42,
  84, 54, 71, 57, 62, 62,
  57, 65, 56, 68, 56, 72,
];

const Q_POINTS: readonly number[] = [
  64.23, 90.99,
  49.19, 94.74, 33.52, 87.84, 26.12, 74.22,
  18.72, 60.6, 21.47, 43.7, 32.81, 33.13,
  44.15, 22.56, 61.2, 20.99, 74.27, 29.32,
  87.34, 37.65, 93.13, 53.77, 88.34, 68.51,
];

const QUESTION_DOT = { x: 56, y: 95 };
const Q_DOT = { x: 83, y: 87 };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function buildMorphPath(t: number): string {
  const p = QUESTION_POINTS.map((from, i) => lerp(from, Q_POINTS[i], t));
  return [
    `M ${p[0].toFixed(2)} ${p[1].toFixed(2)}`,
    `C ${p[2].toFixed(2)} ${p[3].toFixed(2)} ${p[4].toFixed(2)} ${p[5].toFixed(2)} ${p[6].toFixed(2)} ${p[7].toFixed(2)}`,
    `C ${p[8].toFixed(2)} ${p[9].toFixed(2)} ${p[10].toFixed(2)} ${p[11].toFixed(2)} ${p[12].toFixed(2)} ${p[13].toFixed(2)}`,
    `C ${p[14].toFixed(2)} ${p[15].toFixed(2)} ${p[16].toFixed(2)} ${p[17].toFixed(2)} ${p[18].toFixed(2)} ${p[19].toFixed(2)}`,
    `C ${p[20].toFixed(2)} ${p[21].toFixed(2)} ${p[22].toFixed(2)} ${p[23].toFixed(2)} ${p[24].toFixed(2)} ${p[25].toFixed(2)}`,
  ].join(' ');
}

export function isDefaultSvgLogo(logoUrl?: string | null): boolean {
  const trimmed = logoUrl?.trim();
  return !trimmed || trimmed === DEFAULT_LOGO_SVG_PATH || trimmed === '/imgs/zaqueo logo.png';
}

interface BrandLogoProps {
  size?: number;
  logoUrl?: string | null;
  alt?: string;
  /** 'dark-stroke' for light backgrounds, 'light-stroke' for dark backgrounds */
  tone?: 'dark-stroke' | 'light-stroke';
  /** Start as '?' and morph to 'Q' automatically */
  playIntro?: boolean;
  /** Delay in ms before morphing from '?' to 'Q' */
  introDelayMs?: number;
  /** Morph duration in ms */
  durationMs?: number;
  /** Replay ? -> Q on hover */
  interactiveHover?: boolean;
  /** Optional subtle purple halo around the dot */
  glowDot?: boolean;
  className?: string;
  onMorphComplete?: () => void;
}

export function BrandLogo({
  size = 40,
  logoUrl,
  alt = 'Logo Q',
  tone = 'dark-stroke',
  playIntro = false,
  introDelayMs = 480,
  durationMs = 820,
  interactiveHover = false,
  glowDot = false,
  className = '',
  onMorphComplete,
}: BrandLogoProps) {
  const useCustomImg = Boolean(logoUrl?.trim()) && !isDefaultSvgLogo(logoUrl);
  const [progress, setProgress] = useState<number>(playIntro ? 0 : 1);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animatingRef = useRef(false);

  const runMorph = useCallback(
    (delay: number, onDone?: () => void) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        setProgress(1);
        onDone?.();
        return;
      }

      animatingRef.current = true;
      setProgress(0);

      timeoutRef.current = setTimeout(() => {
        const startTime = performance.now();
        const tick = (now: number) => {
          const raw = Math.min(1, (now - startTime) / durationMs);
          setProgress(easeInOutCubic(raw));
          if (raw < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            animatingRef.current = false;
            onDone?.();
          }
        };
        rafRef.current = requestAnimationFrame(tick);
      }, delay);
    },
    [durationMs]
  );

  useEffect(() => {
    if (useCustomImg) return;
    if (playIntro) {
      runMorph(introDelayMs, onMorphComplete);
    } else {
      setProgress(1);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [playIntro, introDelayMs, runMorph, onMorphComplete, useCustomImg]);

  if (useCustomImg && logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        width={size}
        height={size}
        className={`brand-logo-custom ${className}`}
        style={{ width: size, height: size, objectFit: 'contain' }}
      />
    );
  }

  const pathD = buildMorphPath(progress);
  // Subtle curved arc for the purple dot as it travels from ? bottom to Q corner
  const arcLift = Math.sin(progress * Math.PI) * 5;
  const dotX = lerp(QUESTION_DOT.x, Q_DOT.x, progress);
  const dotY = lerp(QUESTION_DOT.y, Q_DOT.y, progress) + arcLift;
  const dotRadius = 8.8 + Math.sin(progress * Math.PI) * 1.1;

  const strokeColor = tone === 'light-stroke' ? '#f8fafc' : '#18181b';
  const dotColor = tone === 'light-stroke' ? '#8b5cf6' : '#7c3aed';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label={alt}
      className={`brand-logo-svg ${className}`}
      onMouseEnter={
        interactiveHover
          ? () => {
              if (!animatingRef.current) runMorph(60);
            }
          : undefined
      }
    >
      <path
        d={pathD}
        stroke={strokeColor}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {glowDot && (
        <circle
          cx={dotX}
          cy={dotY}
          r={dotRadius + 7}
          fill={dotColor}
          opacity={0.22 + progress * 0.14}
        />
      )}
      <circle cx={dotX} cy={dotY} r={dotRadius} fill={dotColor} />
    </svg>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';

interface IntroSplashProps {
  brandName: string;
  enabled: boolean;
  /** Force playing immediately (e.g. preview button in Admin) */
  forcePlay?: boolean;
  onFinish?: () => void;
}

const SESSION_KEY = 'portfolio_intro_q_played';

export function IntroSplash({
  brandName,
  enabled,
  forcePlay = false,
  onFinish,
}: IntroSplashProps) {
  const [visible, setVisible] = useState<boolean>(forcePlay);
  const [phase, setPhase] = useState<'morphing' | 'settled' | 'exiting'>('morphing');

  useEffect(() => {
    if (forcePlay) {
      setVisible(true);
      setPhase('morphing');
      return;
    }
    if (!enabled) return;

    try {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, '1');
      setVisible(true);
      setPhase('morphing');
    } catch {
      // ignora em contextos sem sessionStorage
    }
  }, [enabled, forcePlay]);

  const dismiss = useCallback(() => {
    setPhase('exiting');
    setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 460);
  }, [onFinish]);

  const handleMorphComplete = useCallback(() => {
    setPhase('settled');
    setTimeout(() => {
      dismiss();
    }, 520);
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div
      className={`intro-splash ${phase === 'exiting' ? 'is-exiting' : ''}`}
      onClick={dismiss}
      role="presentation"
      aria-label="Animação de abertura da marca"
    >
      <div className="intro-splash-glow" aria-hidden="true" />
      <div className="intro-splash-stage">
        <BrandLogo
          size={128}
          tone="light-stroke"
          playIntro
          introDelayMs={420}
          durationMs={860}
          glowDot
          onMorphComplete={handleMorphComplete}
        />
        <div className={`intro-splash-caption ${phase !== 'morphing' ? 'is-visible' : ''}`}>
          <strong>{brandName}</strong>
          <span>Ideias em soluções digitais</span>
        </div>
      </div>
      <span className="intro-splash-skip">Clique para pular</span>
    </div>
  );
}

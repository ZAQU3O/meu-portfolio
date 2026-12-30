'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/track-client';

export function PageViewTracker() {
  useEffect(() => {
    try {
      const key = 'portfolio_pv_recorded';
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      trackEvent('page_view', 'home', 'Portfólio');
    } catch {
      // ignora em navegadores restritos
    }
  }, []);

  return null;
}

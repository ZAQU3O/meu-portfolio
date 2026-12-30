'use client';

export function trackEvent(
  eventType: 'page_view' | 'project_click' | 'whatsapp_click',
  targetId?: string,
  targetLabel?: string
): void {
  try {
    const payload = JSON.stringify({ eventType, targetId, targetLabel });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/track', blob);
      return;
    }
    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  } catch {
    // tracking nunca deve afetar a UX
  }
}

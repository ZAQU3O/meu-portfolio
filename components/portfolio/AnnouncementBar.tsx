'use client';

import { useState } from 'react';
import type { AnnouncementConfig } from '@/lib/settings-types';

interface AnnouncementBarProps {
  announcement: AnnouncementConfig;
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!announcement.enabled || !announcement.text.trim() || dismissed) {
    return null;
  }

  return (
    <div className="announcement-bar" role="region" aria-label="Aviso importante">
      <div className="container-wide announcement-inner">
        <div className="announcement-content">
          <i className="ri-megaphone-line" />
          <span>{announcement.text}</span>
          {announcement.ctaLabel && announcement.ctaUrl && (
            <a
              href={announcement.ctaUrl}
              target={announcement.ctaUrl.startsWith('#') ? undefined : '_blank'}
              rel={announcement.ctaUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
              className="announcement-cta"
            >
              {announcement.ctaLabel} <i className="ri-arrow-right-line" />
            </a>
          )}
        </div>
        <button
          type="button"
          className="announcement-close"
          onClick={() => setDismissed(true)}
          aria-label="Fechar aviso"
        >
          <i className="ri-close-line" />
        </button>
      </div>
    </div>
  );
}

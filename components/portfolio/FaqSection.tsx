'use client';

import { useState } from 'react';
import type { FaqItem } from '@/lib/settings-types';

interface FaqSectionProps {
  tag: string;
  title: string;
  faqs: FaqItem[];
}

export function FaqSection({ tag, title, faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section id="faq" className="section-band section-surface-white">
      <div className="container-wide">
        <div className="faq-layout">
          <div className="faq-intro">
            <span className="section-pill">
              <i className="ri-question-answer-line" /> {tag}
            </span>
            <h2>{title}</h2>
            <p>
              Transparência desde o primeiro contato: entenda prazos, entregas e como conduzimos
              cada etapa do seu projeto.
            </p>
            <a href="#contact" className="faq-contact-cta">
              <i className="ri-whatsapp-fill" />
              <span>Tirar dúvida direto no WhatsApp</span>
            </a>
          </div>

          <div className="faq-list">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                  >
                    <span>{faq.question}</span>
                    <i className={isOpen ? 'ri-subtract-line' : 'ri-add-line'} />
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

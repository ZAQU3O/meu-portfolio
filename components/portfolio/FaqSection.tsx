'use client';

import { useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import type { FaqItem } from '@/lib/settings-types';

interface FaqSectionProps {
  tag: string;
  title: string;
  faqs: FaqItem[];
}

const FAQ_PAGE_SIZE = 5;

export function FaqSection({ tag, title, faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(faqs.length / FAQ_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedFaqs = faqs.slice((safePage - 1) * FAQ_PAGE_SIZE, safePage * FAQ_PAGE_SIZE);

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
            {paginatedFaqs.map((faq) => {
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

            <Pagination
              currentPage={safePage}
              totalItems={faqs.length}
              pageSize={FAQ_PAGE_SIZE}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                setOpenId(null);
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

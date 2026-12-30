'use client';

import { useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import type { CompanyItem, CompanyRelationship } from '@/lib/settings-types';

interface CompaniesSectionProps {
  tag: string;
  title: string;
  subtitle: string;
  companies: CompanyItem[];
}

const PAGE_SIZE = 6;

const RELATIONSHIP_LABELS: Record<CompanyRelationship, { label: string; icon: string }> = {
  owner: { label: 'Fundador / Própria', icon: 'ri-vip-crown-line' },
  client: { label: 'Cliente Atendido', icon: 'ri-handshake-line' },
  partner: { label: 'Parceiro', icon: 'ri-links-line' },
  team: { label: 'Equipe / Atuação', icon: 'ri-team-line' },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'E';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function CompaniesSection({
  tag,
  title,
  subtitle,
  companies,
}: CompaniesSectionProps) {
  const [page, setPage] = useState(1);

  const visibleCompanies = companies.filter((c) => c.visible && c.name.trim());
  if (visibleCompanies.length === 0) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(visibleCompanies.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = visibleCompanies.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section id="companies" className="section-band section-surface-subtle" aria-label="Empresas e Marcas">
      <div className="container-wide">
        <div className="section-heading">
          <span className="section-pill">
            <i className="ri-building-2-line" /> {tag}
          </span>
          <h2>{title}</h2>
          {subtitle && <p className="section-lead">{subtitle}</p>}
        </div>

        <div className="companies-grid">
          {paginated.map((company) => {
            const rel = RELATIONSHIP_LABELS[company.relationship] || RELATIONSHIP_LABELS.client;
            return (
              <article key={company.id} className="company-card">
                <div className="company-card-top">
                  <div className="company-logo-box">
                    {company.logoUrl ? (
                      <img src={company.logoUrl} alt={`Logo ${company.name}`} loading="lazy" />
                    ) : (
                      <span>{getInitials(company.name)}</span>
                    )}
                  </div>
                  <span className={`company-rel-pill is-${company.relationship}`}>
                    <i className={rel.icon} />
                    <span>{rel.label}</span>
                  </span>
                </div>

                <div className="company-card-body">
                  <h3>{company.name}</h3>
                  {company.segment && <span className="company-segment">{company.segment}</span>}
                  {company.description && <p>{company.description}</p>}
                </div>

                {company.websiteUrl && (
                  <a
                    href={
                      /^https?:\/\//i.test(company.websiteUrl)
                        ? company.websiteUrl
                        : `https://${company.websiteUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="company-link"
                  >
                    <span>Conhecer marca</span>
                    <i className="ri-arrow-right-up-line" />
                  </a>
                )}
              </article>
            );
          })}
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={visibleCompanies.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>
    </section>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AnalyticsSummary } from '@/lib/settings-types';

interface AnalyticsPanelProps {
  initialSummary: AnalyticsSummary;
}

export function AnalyticsPanel({ initialSummary }: AnalyticsPanelProps) {
  const [summary, setSummary] = useState<AnalyticsSummary>(initialSummary);
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/analytics', { cache: 'no-store' });
      if (!response.ok) return;
      const data = (await response.json()) as { summary?: AnalyticsSummary };
      if (data.summary) setSummary(data.summary);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleClear = async () => {
    if (!window.confirm('Deseja zerar todo o histórico de visitas e cliques registrados?')) {
      return;
    }
    setClearing(true);
    try {
      const response = await fetch('/api/admin/analytics', { method: 'DELETE' });
      if (response.ok) {
        await refresh();
      }
    } finally {
      setClearing(false);
    }
  };

  const maxDaily = Math.max(
    1,
    ...summary.dailyViews.map((d) => Math.max(d.views, d.clicks))
  );
  const conversionRate =
    summary.totalViews > 0
      ? ((summary.totalWhatsAppClicks / summary.totalViews) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="cms-stack">
      <div className="cms-card">
        <div className="cms-card-header-row">
          <div>
            <h3>Desempenho do Portfólio (Analytics Nativo no Neon)</h3>
            <p className="cms-card-desc">
              Acompanhe visitas ao portfólio, quais projetos mais geram cliques e conversões no Bot
              WhatsApp — sem precisar de scripts pesados de terceiros.
            </p>
          </div>
          <div className="cms-repeater-actions">
            <button
              type="button"
              className="admin-btn-secondary small"
              disabled={loading}
              onClick={() => void refresh()}
            >
              <i className={loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'} />
              <span>Atualizar</span>
            </button>
            <button
              type="button"
              className="admin-btn-danger small"
              disabled={clearing}
              onClick={() => void handleClear()}
            >
              <i className="ri-delete-bin-line" />
              <span>Zerar dados</span>
            </button>
          </div>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Visitas totais</span>
            <strong>{summary.totalViews}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Visitas (últimos 7 dias)</span>
            <strong>{summary.viewsLast7Days}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Cliques em projetos</span>
            <strong>{summary.totalProjectClicks}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Cliques WhatsApp ({conversionRate}%)</span>
            <strong>{summary.totalWhatsAppClicks}</strong>
          </div>
        </div>
      </div>

      <div className="analytics-grid-2">
        <div className="cms-card">
          <h3>Atividade nos Últimos 7 Dias</h3>
          <p className="cms-card-desc">Comparativo diário de visitas (azul) e cliques (verde).</p>

          {summary.dailyViews.length === 0 ? (
            <div className="cms-empty-inline">Ainda não há eventos registrados.</div>
          ) : (
            <div className="analytics-chart">
              {summary.dailyViews.map((day) => (
                <div key={day.date} className="analytics-bar-col">
                  <div className="analytics-bars">
                    <div
                      className="analytics-bar is-views"
                      style={{ height: `${Math.max(4, (day.views / maxDaily) * 100)}%` }}
                      title={`${day.views} visitas`}
                    />
                    <div
                      className="analytics-bar is-clicks"
                      style={{ height: `${Math.max(4, (day.clicks / maxDaily) * 100)}%` }}
                      title={`${day.clicks} cliques`}
                    />
                  </div>
                  <span className="analytics-bar-label">{day.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cms-card">
          <h3>Projetos Mais Clicados</h3>
          <p className="cms-card-desc">
            Ranking de projetos que mais despertam interesse nos visitantes.
          </p>

          {summary.topProjects.length === 0 ? (
            <div className="cms-empty-inline">
              Nenhum clique em projetos registrado ainda. Assim que visitantes clicarem em
              &ldquo;Ver Projeto Online&rdquo;, o ranking aparece aqui.
            </div>
          ) : (
            <div className="analytics-ranking">
              {summary.topProjects.map((item, idx) => (
                <div key={item.projectId} className="analytics-rank-row">
                  <span className="analytics-rank-pos">#{idx + 1}</span>
                  <strong>{item.title}</strong>
                  <span className="analytics-rank-count">{item.clicks} cliques</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

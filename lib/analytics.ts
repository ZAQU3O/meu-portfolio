import { getSql, isDatabaseConfigured } from './db';
import type { AnalyticsSummary } from './settings-types';

let analyticsInitPromise: Promise<void> | null = null;

export type TrackEventType = 'page_view' | 'project_click' | 'whatsapp_click';

export async function ensureAnalyticsTable(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!analyticsInitPromise) {
    const sql = getSql();
    analyticsInitPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS analytics_events (
          id BIGSERIAL PRIMARY KEY,
          event_type TEXT NOT NULL,
          target_id TEXT,
          target_label TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_analytics_type_created
        ON analytics_events (event_type, created_at DESC)
      `;
    })().catch((err) => {
      analyticsInitPromise = null;
      throw err;
    });
  }

  await analyticsInitPromise;
}

export async function recordAnalyticsEvent(
  eventType: TrackEventType,
  targetId?: string | null,
  targetLabel?: string | null
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureAnalyticsTable();
  const sql = getSql();
  await sql`
    INSERT INTO analytics_events (event_type, target_id, target_label)
    VALUES (
      ${eventType},
      ${targetId ? targetId.slice(0, 120) : null},
      ${targetLabel ? targetLabel.slice(0, 180) : null}
    )
  `;
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const empty: AnalyticsSummary = {
    totalViews: 0,
    viewsLast7Days: 0,
    totalProjectClicks: 0,
    totalWhatsAppClicks: 0,
    dailyViews: [],
    topProjects: [],
  };

  if (!isDatabaseConfigured()) return empty;

  try {
    await ensureAnalyticsTable();
    const sql = getSql();

    const totals = (await sql`
      SELECT
        COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS total_views,
        COUNT(*) FILTER (WHERE event_type = 'page_view' AND created_at >= NOW() - INTERVAL '7 days')::int AS views_7d,
        COUNT(*) FILTER (WHERE event_type = 'project_click')::int AS project_clicks,
        COUNT(*) FILTER (WHERE event_type = 'whatsapp_click')::int AS whatsapp_clicks
      FROM analytics_events
    `) as Array<{
      total_views: number;
      views_7d: number;
      project_clicks: number;
      whatsapp_clicks: number;
    }>;

    const dailyRows = (await sql`
      SELECT
        TO_CHAR(d::date, 'DD/MM') AS label,
        COUNT(e.id) FILTER (WHERE e.event_type = 'page_view')::int AS views,
        COUNT(e.id) FILTER (WHERE e.event_type IN ('project_click', 'whatsapp_click'))::int AS clicks
      FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') AS d
      LEFT JOIN analytics_events e ON e.created_at::date = d::date
      GROUP BY d::date
      ORDER BY d::date ASC
    `) as Array<{ label: string; views: number; clicks: number }>;

    const topRows = (await sql`
      SELECT
        COALESCE(target_id, 'unknown') AS project_id,
        COALESCE(MAX(target_label), 'Projeto') AS title,
        COUNT(*)::int AS clicks
      FROM analytics_events
      WHERE event_type = 'project_click'
      GROUP BY target_id
      ORDER BY clicks DESC
      LIMIT 8
    `) as Array<{ project_id: string; title: string; clicks: number }>;

    const t = totals[0];
    return {
      totalViews: t?.total_views ?? 0,
      viewsLast7Days: t?.views_7d ?? 0,
      totalProjectClicks: t?.project_clicks ?? 0,
      totalWhatsAppClicks: t?.whatsapp_clicks ?? 0,
      dailyViews: dailyRows.map((r) => ({
        date: r.label,
        views: Number(r.views ?? 0),
        clicks: Number(r.clicks ?? 0),
      })),
      topProjects: topRows.map((r) => ({
        projectId: r.project_id,
        title: r.title,
        clicks: Number(r.clicks ?? 0),
      })),
    };
  } catch (error) {
    console.error('Erro ao consultar analytics:', error);
    return empty;
  }
}

export async function clearAnalyticsEvents(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureAnalyticsTable();
  const sql = getSql();
  await sql`DELETE FROM analytics_events`;
}

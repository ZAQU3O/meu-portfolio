import type { MetricItem } from '@/lib/settings-types';

interface MetricsProps {
  metrics: MetricItem[];
}

export function Metrics({ metrics }: MetricsProps) {
  return (
    <section className="metrics-band" aria-label="Indicadores profissionais">
      <div className="container-wide">
        <div
          className="metrics-grid"
          style={{
            gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, metrics.length))}, minmax(0, 1fr))`,
          }}
        >
          {metrics.map((metric) => (
            <div key={metric.id} className="metric-card">
              <div className="metric-icon">
                <i className={metric.icon || 'ri-bar-chart-box-line'} />
              </div>
              <div>
                <strong>{metric.value}</strong>
                <p>{metric.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

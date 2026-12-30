const METRICS = [
  { value: '12+', label: 'Projetos web entregues' },
  { value: '98%', label: 'Satisfação em feedbacks' },
  { value: '24h', label: 'Tempo médio para primeiro retorno' },
];

export function Metrics() {
  return (
    <section className="metrics-section" aria-label="Indicadores profissionais">
      {METRICS.map((metric) => (
        <div key={metric.label} className="metric-card">
          <strong>{metric.value}</strong>
          <p>{metric.label}</p>
        </div>
      ))}
    </section>
  );
}

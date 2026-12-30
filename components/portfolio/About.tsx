import type { ServiceItem } from '@/lib/settings-types';

interface AboutProps {
  tag: string;
  title: string;
  services: ServiceItem[];
}

export function About({ tag, title, services }: AboutProps) {
  return (
    <section id="about" className="section-band section-surface-subtle">
      <div className="container-wide">
        <div className="section-heading">
          <span className="section-pill">
            <i className="ri-sparkling-line" /> {tag}
          </span>
          <h2>{title}</h2>
        </div>

        <div className="about-grid">
          {services.map((service) => (
            <article key={service.id} className="about-card">
              {service.imageUrl ? (
                <div className="about-card-media">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    loading="lazy"
                    width={460}
                    height={210}
                  />
                  <span className="about-card-icon">
                    <i className={service.icon || 'ri-code-box-line'} />
                  </span>
                </div>
              ) : (
                <div className="about-card-icon-only">
                  <i className={service.icon || 'ri-code-box-line'} />
                </div>
              )}

              <div className="about-card-body">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

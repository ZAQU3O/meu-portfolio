import type { TestimonialItem } from '@/lib/settings-types';

interface TestimonialsProps {
  tag: string;
  title: string;
  testimonials: TestimonialItem[];
}

export function Testimonials({ tag, title, testimonials }: TestimonialsProps) {
  return (
    <section className="section-band section-surface-subtle" aria-label="Depoimentos">
      <div className="container-wide">
        <div className="section-heading">
          <span className="section-pill">
            <i className="ri-chat-quote-line" /> {tag}
          </span>
          <h2>{title}</h2>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((item) => {
            const count = Math.min(5, Math.max(1, item.rating || 5));
            const stars = '★'.repeat(count) + '☆'.repeat(5 - count);
            return (
              <article key={item.id} className="testimonial-card">
                <div className="stars" aria-label={`${count} de 5 estrelas`}>
                  {stars}
                </div>
                <p>&ldquo;{item.quote.replace(/^"+|"+$/g, '')}&rdquo;</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar" aria-hidden="true">
                    {item.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h3>{item.name}</h3>
                    <span>{item.role}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { MessageSquareQuote, Star } from 'lucide-react';
import { TESTIMONIALS } from '@/lib/site-content';
import { Reveal, SectionHeading } from './Reveal';
import { WhatsAppIcon, whatsAppLink } from './WhatsAppIcon';

export function Testimonials() {
  const hasReviews = TESTIMONIALS.length > 0;

  return (
    <section id="opiniones" aria-labelledby="opiniones-title" className="section bg-surface-sunken/60 defer-render">
      <div className="container-site space-y-10 sm:space-y-12">
        <SectionHeading id="opiniones-title" eyebrow="Opiniones" title="Lo que dicen nuestros clientes" />

        {hasReviews ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal as="li" key={`${t.author}-${i}`} delay={(i % 3) * 80} className="h-full">
                <figure className="card flex h-full flex-col p-6">
                  {t.rating ? (
                    <div className="mb-3 flex gap-0.5 text-accent" aria-label={`${t.rating} de 5 estrellas`}>
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${s < (t.rating ?? 0) ? 'fill-current' : 'opacity-30'}`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  ) : null}
                  <blockquote className="flex-1 text-ink">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm font-semibold text-ink-muted">
                    {t.author}
                    {t.source ? <span className="font-normal text-ink-subtle"> • {t.source}</span> : null}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        ) : (
          <Reveal className="card mx-auto flex max-w-2xl flex-col items-center gap-4 p-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-ui bg-brand-400/10 text-brand-400">
              <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="text-lead text-ink-muted">
              Estamos sumando las opiniones de nuestros clientes. ¿Ya nos visitaste? Contanos cómo te fue.
            </p>
            <a
              href={whatsAppLink('Hola Lavadero San Rafael, quiero dejar mi opinión sobre el servicio.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <WhatsAppIcon className="h-5 w-5 text-whatsapp" />
              Dejar mi opinión
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
}

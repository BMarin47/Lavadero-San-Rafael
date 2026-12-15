import { Clock, MapPin, Navigation } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config';
import { LOCATION, OPENING_HOURS } from '@/lib/site-content';
import { Reveal, SectionHeading } from './Reveal';
import { DEFAULT_WHATSAPP_MESSAGE, WhatsAppIcon, whatsAppLink } from './WhatsAppIcon';

export function Location() {
  const place = LOCATION.address || `${BRAND_CONFIG.fullLocation}, Argentina`;
  const mapsQuery = encodeURIComponent(LOCATION.address ? `${BRAND_CONFIG.name}, ${LOCATION.address}` : place);
  const directionsUrl = LOCATION.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <section id="ubicacion" aria-labelledby="ubicacion-title" className="section defer-render">
      <div className="container-site space-y-10 sm:space-y-12">
        <SectionHeading id="ubicacion-title" eyebrow="Ubicación y contacto" title="Te esperamos en San Rafael" />

        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <Reveal className="card space-y-7 p-6 sm:p-8">
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui bg-brand-400/10 text-brand-400">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-h3 font-bold text-ink">Dirección</h3>
                <p className="text-ink-muted">{place}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui bg-brand-400/10 text-brand-400">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <h3 className="text-h3 font-bold text-ink">Horarios</h3>
                <dl className="mt-2 divide-y divide-line">
                  {OPENING_HOURS.map((row) => (
                    <div key={row.days} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2">
                      <dt className="text-ink-muted">{row.days}</dt>
                      <dd className="font-medium text-ink">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui bg-whatsapp/10 text-whatsapp">
                <WhatsAppIcon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-h3 font-bold text-ink">Contacto</h3>
                <a
                  href={whatsAppLink(DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-ui-sm text-ink-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
                >
                  {BRAND_CONFIG.whatsappDisplay}
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={whatsAppLink(DEFAULT_WHATSAPP_MESSAGE)} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1">
                <WhatsAppIcon className="h-5 w-5" />
                Escribinos
              </a>
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost flex-1">
                <Navigation className="h-5 w-5" aria-hidden="true" />
                Cómo llegar
              </a>
            </div>
          </Reveal>

          <Reveal delay={100} className="card overflow-hidden p-0">
            {LOCATION.address ? (
              <iframe
                title={`Mapa: ${BRAND_CONFIG.name}`}
                src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[320px] w-full border-0"
              />
            ) : (
              <div className="relative flex h-full min-h-[280px] flex-col items-center justify-center gap-3 bg-surface-sunken p-8 text-center">
                {/* Trama de calles decorativa, liviana, sin cargar Google Maps */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.15]"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgb(var(--color-brand-600)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--color-brand-600)) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-ink shadow-soft-lg">
                  <MapPin className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="relative font-display text-xl font-bold text-ink">{BRAND_CONFIG.fullLocation}</p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative text-sm font-semibold text-brand-300 underline underline-offset-4 hover:text-brand-400"
                >
                  Ver en Google Maps
                </a>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

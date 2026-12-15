import Image from 'next/image';
import { MapPin, Clock } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config';
import { COVER_IMAGE, HOURS_SHORT, LOCATION } from '@/lib/site-content';
import { WhatsAppIcon, whatsAppLink, DEFAULT_WHATSAPP_MESSAGE } from './WhatsAppIcon';

/**
 * Portada de la pantalla de reserva (con sesión iniciada): foto del local,
 * nombre, ubicación, horario y WhatsApp. Mismo lenguaje visual que la app
 * de la barbería. Si todavía no hay foto (COVER_IMAGE vacío) usa una textura cálida.
 */
export function BookingHeroCard() {
  const place = LOCATION.address || 'San Rafael, Mendoza';

  return (
    <header className="relative flex min-h-[176px] overflow-hidden rounded-ui-lg border border-line-strong bg-surface sm:min-h-[220px]">
      <div className="absolute inset-0">
        {COVER_IMAGE ? (
          <Image src={COVER_IMAGE} alt="" fill priority sizes="(max-width: 672px) 100vw, 672px" className="object-cover" />
        ) : (
          <div className="cover-fallback absolute inset-0" />
        )}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />

      <div className="relative flex w-full items-end justify-between gap-3 self-end p-4 sm:p-6">
        <div className="flex min-w-0 items-end gap-3 sm:gap-4">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-ui border border-white/20 bg-surface font-display text-xl text-brand-400 sm:h-20 sm:w-20 sm:text-2xl"
          >
            LSR
          </span>
          <div className="min-w-0">
            <p className="font-display text-2xl leading-tight text-ink sm:text-3xl">{BRAND_CONFIG.name}</p>
            <div className="mt-1 flex flex-col gap-0.5 text-sm text-ink-muted sm:flex-row sm:flex-wrap sm:gap-x-4">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                {place}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                {HOURS_SHORT}
              </span>
            </div>
          </div>
        </div>

        <a
          href={whatsAppLink(DEFAULT_WHATSAPP_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribinos por WhatsApp"
          className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-ui border border-white/20 bg-background/70 px-3 text-sm font-medium text-ink transition-colors hover:bg-surface sm:px-4"
        >
          <WhatsAppIcon className="h-5 w-5 text-whatsapp" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </header>
  );
}

import { Droplets } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config';
import { DEFAULT_WHATSAPP_MESSAGE, whatsAppLink } from './WhatsAppIcon';

export function SiteFooter({ showSectionLinks = true }: { showSectionLinks?: boolean }) {
  return (
    // pb extra en celular para que el botón flotante de WhatsApp no tape el texto
    <footer className="theme-dark defer-render border-t border-line bg-surface-sunken pb-28 pt-12 [contain-intrinsic-size:auto_420px] sm:pb-12">
      <div className="container-site grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-ui bg-gradient-to-br from-brand-400 to-brand-600 text-slate-950">
              <Droplets className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <p className="font-display text-lg font-bold text-ink">Lavadero San Rafael • Detailing & Lavadero</p>
          </div>
          <p className="max-w-sm text-sm text-ink-muted">
            San Rafael, Mendoza, Argentina • Contacto: <span className="whitespace-nowrap">{BRAND_CONFIG.whatsappDisplay}</span>
          </p>
        </div>

        {showSectionLinks && (
          <nav aria-label="Secciones del pie de página">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-subtle">Secciones</p>
            <ul className="space-y-2 text-sm">
              {[
                ['#servicios', 'Servicios y precios'],
                ['#planes', 'Planes mensuales'],
                ['#galeria', 'Antes y después'],
                ['#ubicacion', 'Ubicación y horarios'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="rounded-ui-sm text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-subtle">Atención</p>
          <p className="text-sm leading-relaxed text-ink-muted">{BRAND_CONFIG.businessHoursText}</p>
          <a
            href={whatsAppLink(DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block rounded-ui-sm text-sm font-semibold text-brand-300 hover:text-brand-400"
          >
            Escribinos por WhatsApp
          </a>
        </div>
      </div>

      <div className="container-site mt-10 border-t border-line pt-6">
        <p className="text-sm text-ink-subtle">
          © {new Date().getFullYear()} Lavadero San Rafael. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}

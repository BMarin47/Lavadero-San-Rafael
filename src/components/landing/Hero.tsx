import { ArrowRight, CalendarCheck, Car, Clock, CreditCard, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { VEHICLE_CONFIG } from '@/lib/config';
import { DEFAULT_WHATSAPP_MESSAGE, WhatsAppIcon, whatsAppLink } from './WhatsAppIcon';

const minPrice = Math.min(...Object.values(VEHICLE_CONFIG).map((v) => v.price));

const STEPS = [
  { icon: Car, title: 'Elegí tu vehículo', text: 'Auto, SUV, camioneta o utilitario.' },
  { icon: CalendarCheck, title: 'Elegí día y horario', text: 'Ves los turnos disponibles en vivo.' },
  { icon: CreditCard, title: 'Confirmá tu reserva', text: 'Mercado Pago, o efectivo o transferencia con 5% OFF.' },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="theme-dark hero-backdrop relative overflow-hidden">
      <div className="container-site grid items-center gap-12 pb-16 pt-10 sm:pb-20 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-24">
        <div className="space-y-6 text-center lg:text-left">
          <p className="chip mx-auto border-brand-400/30 bg-brand-400/10 text-brand-300 lg:mx-0">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            San Rafael, Mendoza • Turnos Online en Vivo
          </p>

          <h1 id="hero-title" className="text-display font-extrabold text-ink">
            Lavadero <span className="text-brand-400">San Rafael</span>
          </h1>

          <p className="mx-auto max-w-xl text-lead text-ink-muted lg:mx-0">
            Lavadero Artesanal, Detailing & Turnos en Vivo. Calidad de detalle para que tu auto brille como recién salido de concesionaria.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a href="#reservar" className="btn-accent text-base">
              Reservar turno
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={whatsAppLink(DEFAULT_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <WhatsAppIcon className="h-5 w-5 text-whatsapp" />
              Escribinos por WhatsApp
            </a>
          </div>

          <ul className="flex flex-wrap justify-center gap-2 pt-2 lg:justify-start" aria-label="Beneficios">
            <li className="chip">
              <Sparkles className="h-4 w-4 text-brand-400" aria-hidden="true" />
              Lavado Artesanal
            </li>
            <li className="chip">
              <Clock className="h-4 w-4 text-brand-400" aria-hidden="true" />
              Cero Filas de Espera
            </li>
            <li className="chip">
              <ShieldCheck className="h-4 w-4 text-brand-400" aria-hidden="true" />
              Garantía Lavadero San Rafael
            </li>
          </ul>
        </div>

        {/* Tarjeta lateral (escritorio): cómo funciona la reserva */}
        <div className="hidden lg:block">
          <div className="card relative space-y-6 p-8 shadow-soft-lg">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-6">
              <div>
                <p className="text-sm font-medium text-ink-subtle">Lavado completo</p>
                <p className="font-display text-3xl font-extrabold text-ink">
                  desde ${minPrice.toLocaleString('es-AR')}
                </p>
              </div>
              <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-300">
                5% OFF en efectivo
              </span>
            </div>
            <ol className="space-y-5">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui bg-brand-400/10 text-brand-400">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">
                      <span className="sr-only">Paso {i + 1}: </span>
                      {step.title}
                    </p>
                    <p className="text-sm text-ink-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a href="#reservar" className="btn-accent w-full">
              Reservar turno
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

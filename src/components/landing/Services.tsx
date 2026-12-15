import { ArrowRight, Bus, Car, CarFront, Clock, Truck, type LucideIcon } from 'lucide-react';
import { VEHICLE_CONFIG, calculateBookingPrice, type VehicleCategoryType } from '@/lib/config';
import { Reveal, SectionHeading } from './Reveal';

const ICONS: Record<VehicleCategoryType, LucideIcon> = {
  CAR: Car,
  SUV: CarFront,
  PICKUP: Truck,
  LARGE_PICKUP: Truck,
  UTILITY: Bus,
};

const ORDER: VehicleCategoryType[] = ['CAR', 'SUV', 'PICKUP', 'LARGE_PICKUP', 'UTILITY'];

/** Tarjetas de servicio y precio, tomadas de config.ts (no hay precios escritos a mano acá). */
export function Services() {
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="section defer-render">
      <div className="container-site space-y-10 sm:space-y-12">
        <SectionHeading
          id="servicios-title"
          eyebrow="Servicios y precios"
          title="Lavado completo para cada vehículo"
          description="Elegí la categoría de tu vehículo. Pagando en efectivo o transferencia tenés 5% de descuento."
        />

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ORDER.map((type, i) => {
            const vehicle = VEHICLE_CONFIG[type];
            const Icon = ICONS[type];
            const cashPrice = calculateBookingPrice(type, 'CASH');
            return (
              <Reveal as="li" key={type} delay={i * 60} className="h-full">
                <article className="card card-hover flex h-full flex-col p-5 sm:p-6">
                  <div className="flex items-center gap-3 lg:flex-col lg:items-start">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-ui bg-brand-400/10 text-brand-400">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-h3 font-bold text-ink">{vehicle.label}</h3>
                      <p className="text-sm text-ink-subtle">{vehicle.sublabel}</p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-1">
                    <p className="font-display text-3xl font-extrabold tracking-tight text-ink">
                      ${vehicle.price.toLocaleString('es-AR')}
                    </p>
                    <p className="flex items-center gap-1.5 text-sm text-ink-muted">
                      <Clock className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                      Lavado completo • {vehicle.durationHours} hs
                    </p>
                    <p className="text-sm font-medium text-emerald-300">
                      ${cashPrice.toLocaleString('es-AR')} en efectivo o transferencia
                    </p>
                  </div>

                  <a
                    href="#reservar"
                    className="mt-6 inline-flex items-center gap-1.5 self-start rounded-ui-sm py-1 text-sm font-semibold text-brand-300 transition-colors hover:text-brand-400 lg:mt-auto lg:pt-6"
                  >
                    Reservar turno
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only"> para {vehicle.label}</span>
                  </a>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

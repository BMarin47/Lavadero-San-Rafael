import { CalendarClock, Car, CreditCard, Repeat, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import { Reveal, SectionHeading } from './Reveal';

/**
 * Basado solo en lo que el sitio ya ofrecía (badges, medios de pago, planes y categorías).
 * Revisar los textos descriptivos antes de publicar.
 */
const REASONS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Sparkles,
    title: 'Lavado Artesanal',
    text: 'Calidad de detalle para que tu auto brille como recién salido de concesionaria.',
  },
  {
    icon: CalendarClock,
    title: 'Cero Filas de Espera',
    text: 'Reservás tu turno online y elegís el día y horario que te quedan cómodos.',
  },
  {
    icon: ShieldCheck,
    title: 'Garantía Lavadero San Rafael',
    text: 'Cada vehículo se atiende con el mismo cuidado, del primero al último turno del día.',
  },
  {
    icon: CreditCard,
    title: 'Pagás como prefieras',
    text: 'Mercado Pago con tarjetas de débito, crédito o dinero en cuenta, o efectivo o transferencia con 5% OFF.',
  },
  {
    icon: Repeat,
    title: 'Planes sin permanencia',
    text: 'Sin permanencia mínima. Podés pausar o cambiar de plan cuando quieras.',
  },
  {
    icon: Car,
    title: 'Para todo tipo de vehículo',
    text: 'Autos, SUV, camionetas, camionetas grandes y Trafic / utilitarios.',
  },
];

export function WhyUs() {
  return (
    <section id="por-que-elegirnos" aria-labelledby="por-que-title" className="section bg-surface-sunken/60 defer-render">
      <div className="container-site space-y-10 sm:space-y-12">
        <SectionHeading
          id="por-que-title"
          eyebrow="Por qué elegirnos"
          title="Tu auto impecable, sin perder tiempo"
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason, i) => (
            <Reveal as="li" key={reason.title} delay={(i % 3) * 80} className="h-full">
              <div className="card h-full p-6">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-ui bg-accent/10 text-accent">
                  <reason.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-h3 font-bold text-ink">{reason.title}</h3>
                <p className="mt-2 text-ink-muted">{reason.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ChevronDown,
  Check,
  Crown,
  ShieldCheck,
  Zap,
  Car,
} from 'lucide-react';
import { VehicleType, VEHICLE_CONFIG } from './VehicleSelector';
import { PLANS_CATALOG, PlanCode } from './ServiceModeSelector';
import { BRAND_CONFIG } from '@/lib/config';

interface PlansAccordionProps {
  initialVehicleType?: VehicleType;
  onSelectPlan?: (planCode: PlanCode) => void;
  className?: string;
  /** Mostrar los planes desplegados de entrada (portada pública) */
  defaultOpen?: boolean;
}

export function PlansAccordion({
  initialVehicleType = 'CAR',
  onSelectPlan,
  className = '',
  defaultOpen = false,
}: PlansAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>(initialVehicleType);

  useEffect(() => {
    setSelectedVehicle(initialVehicleType);
  }, [initialVehicleType]);

  const vehicleOptions: { type: VehicleType; label: string }[] = [
    { type: 'CAR', label: 'Auto' },
    { type: 'SUV', label: 'SUV' },
    { type: 'PICKUP', label: 'Camioneta' },
    { type: 'LARGE_PICKUP', label: 'Camioneta Grande' },
    { type: 'UTILITY', label: 'Trafic / Utilitario' },
  ];

  return (
    <div
      className={`rounded-ui-lg border border-line bg-surface shadow-soft overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* BOTÓN COLAPSABLE (HEADER COMPACTO - CERO SCROLL) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-white/[0.03] cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-ui bg-accent/15 flex items-center justify-center text-accent shrink-0">
            <Crown className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display font-bold text-base sm:text-lg text-ink tracking-tight">
                Planes Mensuales de Lavado
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-400/10 text-emerald-300 uppercase tracking-wider">
                Ahorrá hasta 20%
              </span>
            </div>
            <p className="text-sm text-ink-muted truncate mt-0.5">
              Plata • Oro • Platino VIP — Tocá para {isOpen ? 'ocultar beneficios' : 'ver beneficios y tarifas'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-sm font-semibold text-brand-300">
            {isOpen ? 'Cerrar' : 'Ver Planes'}
          </span>
          <div
            className={`w-8 h-8 rounded-ui-sm bg-white/[0.06] flex items-center justify-center text-brand-300 transition-transform duration-300 ${
              isOpen ? 'rotate-180 bg-brand-400/15' : ''
            }`}
          >
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
      </button>

      {/* CONTENIDO DESPLEGABLE (EXPANSIÓN SUAVE) */}
      {isOpen && (
        <div className="px-4 sm:px-6 pb-6 pt-2 border-t border-line space-y-5">
          {/* SELECTOR RÁPIDO DE VEHÍCULO PARA TARIFAS EXACTAS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
            <span className="text-sm font-semibold text-ink-muted flex items-center gap-1.5">
              <Car className="w-4 h-4 text-brand-400" aria-hidden="true" />
              Precios calculados para:
            </span>
            <div className="flex flex-wrap p-1 rounded-ui bg-surface-sunken border border-line gap-1">
              {vehicleOptions.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setSelectedVehicle(opt.type)}
                  aria-pressed={selectedVehicle === opt.type}
                  className={`min-h-9 px-3 py-1.5 rounded-ui-sm text-sm font-semibold transition-colors cursor-pointer ${
                    selectedVehicle === opt.type
                      ? 'bg-brand-400 text-slate-950 shadow-soft-sm'
                      : 'text-ink-muted hover:text-ink hover:bg-white/[0.05]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* GRID DE LOS 3 PLANES (PLATA, ORO, PLATINO) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3">
            {PLANS_CATALOG.map((plan) => {
              const pricing = plan.prices[selectedVehicle] || plan.prices.CAR;
              const isPopular = plan.isPopular;

              return (
                <div
                  key={plan.code}
                  className={`relative rounded-ui-lg p-5 sm:p-6 flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 ${
                    isPopular
                      ? 'bg-surface-raised border-2 border-brand-400 shadow-soft-lg'
                      : 'bg-surface-raised/60 border border-line hover:border-line-strong hover:shadow-soft'
                  }`}
                >
                  {/* BADGE DESTACADO */}
                  {plan.badge && (
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-soft-sm ${
                          isPopular
                            ? 'bg-brand-400 text-slate-950'
                            : 'bg-surface text-brand-300 border border-line-strong'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="pt-1">
                      <h3 className="font-display font-bold text-xl text-ink tracking-tight">
                        {plan.name}
                      </h3>
                      <p className="text-sm text-brand-300 font-semibold mt-0.5">
                        {plan.washes} lavados completos por mes
                      </p>
                    </div>

                    {/* PRECIO MENSUAL */}
                    <div className="p-3.5 rounded-ui bg-surface-sunken border border-line space-y-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold text-ink tracking-tight">
                          ${pricing.price.toLocaleString('es-AR')}
                        </span>
                        <span className="text-sm text-ink-subtle line-through">
                          ${pricing.orig.toLocaleString('es-AR')}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-emerald-300">
                        Abono mensual • Precio congelado
                      </p>
                    </div>

                    {/* BENEFICIOS / FEATURES */}
                    <ul className="space-y-2 pt-1 text-left">
                      {plan.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-sm text-ink-muted"
                        >
                          <Check className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="leading-tight">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* ACCIÓN POR PLAN */}
                  <div className="pt-4 mt-auto">
                    <a
                      href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                        `Hola ${BRAND_CONFIG.name}, me interesa suscribirme al ${plan.name} para mi ${VEHICLE_CONFIG[selectedVehicle].label} ($${pricing.price.toLocaleString('es-AR')} mensual). ¿Cómo procedemos?`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onSelectPlan?.(plan.code)}
                      className={`w-full ${isPopular ? 'btn-accent' : 'btn-ghost'}`}
                    >
                      <Zap className="w-4 h-4" aria-hidden="true" />
                      <span>Pedir {plan.name}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-1">
            <p className="text-sm text-ink-muted flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
              Sin permanencia mínima • Podés pausar o cambiar de plan cuando quieras.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default PlansAccordion;

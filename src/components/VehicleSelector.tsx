'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Car, CarFront, Truck, Bus, Check, Clock } from 'lucide-react';
import {
  VEHICLE_CONFIG,
  VehicleCategoryType as VehicleType,
  normalizeVehicleType,
} from '@/lib/config';
import { VEHICLE_IMAGES } from '@/lib/site-content';

export type { VehicleType };
export { VEHICLE_CONFIG };

export interface VehicleSelectorProps {
  selectedType: VehicleType;
  onTypeChange: (type: VehicleType) => void;
  selectedBrand?: string;
  onBrandChange?: (brand: string) => void;
  selectedModel?: string;
  onModelChange?: (model: string) => void;
  customBrandText?: string;
  onCustomBrandTextChange?: (text: string) => void;
  customModelText?: string;
  onCustomModelTextChange?: (text: string) => void;
  compact?: boolean;
  onAutoAdvance?: () => void;
}

const renderVehicleIcon = (type: VehicleType, compact: boolean) => {
  const sizeClass = compact ? 'w-5 h-5' : 'w-5 h-5';
  switch (type) {
    case 'CAR':
      return <Car className={`${sizeClass} stroke-[2.2]`} />;
    case 'SUV':
      return <CarFront className={`${sizeClass} stroke-[2.3]`} />;
    case 'PICKUP':
      return <Truck className={`${sizeClass} stroke-[2.2]`} />;
    case 'LARGE_PICKUP':
      return <Truck className={`${sizeClass} stroke-[2.6] scale-110`} />;
    case 'UTILITY':
      return <Bus className={`${sizeClass} stroke-[2.2]`} />;
    default:
      return <Car className={sizeClass} />;
  }
};

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
  selectedType,
  onTypeChange,
  compact = false,
  onAutoAdvance,
}) => {
  const handleCategoryClick = (newType: VehicleType) => {
    onTypeChange(newType);
    if (onAutoAdvance) {
      onAutoAdvance();
    }
  };

  const vehicleTypes = Object.keys(VEHICLE_CONFIG) as VehicleType[];

  if (compact) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink-muted">Categoría y Tamaño</span>
          <span className="text-xs text-ink-subtle">Tarifa base • Tiempo est.</span>
        </div>

        <ul className="grid grid-cols-1 gap-3">
          {vehicleTypes.map((type) => {
            const cfg = VEHICLE_CONFIG[type];
            const isSelected = normalizeVehicleType(selectedType) === type;
            const photo = VEHICLE_IMAGES[type];

            return (
              <li key={type} className="flex">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCategoryClick(type)}
                  aria-pressed={isSelected}
                  className={`group relative flex w-full overflow-hidden rounded-ui-lg border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/70'
                      : 'border-line-strong bg-ink/[0.03] hover:border-ink/25 hover:bg-ink/[0.05]'
                  }`}
                >
                  {/* Foto del vehículo (o ícono mientras no haya foto) */}
                  <div className="relative w-24 shrink-0 self-stretch bg-surface-raised sm:w-32 min-h-24">
                    {photo ? (
                      <Image
                        src={photo}
                        alt={cfg.label}
                        fill
                        sizes="128px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-500/20 via-surface-raised to-surface">
                        <span className="flex h-12 w-12 items-center justify-center rounded-ui-lg border border-brand-500/30 bg-brand-500/15 text-brand-400">
                          {renderVehicleIcon(type, false)}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Datos */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-3.5 sm:p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-lg font-semibold leading-snug text-ink">{cfg.label}</span>
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isSelected ? 'border-brand-400 bg-brand-500 text-[#16110a]' : 'border-ink-subtle/60'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </div>
                      <span className="mt-0.5 block text-sm text-ink-muted">{cfg.sublabel}</span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
                        <Clock className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                        {cfg.durationHours} hs
                      </span>
                      <span className={`text-xl font-bold tracking-tight ${isSelected ? 'text-brand-300' : 'text-ink'}`}>
                        ${cfg.price.toLocaleString('es-AR')}
                      </span>
                    </div>
                  </div>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <div className="luxury-glass rounded-3xl p-6 sm:p-8 space-y-7 transition-all duration-300">
      {/* Header de Sección */}
      <div className="flex items-center justify-between border-b border-line pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-500/20 to-brand-600/20 border border-brand-500/30 text-brand-400 flex items-center justify-center shadow-md shadow-brand-500/10">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-ink tracking-tight flex items-center gap-2">
              <span>Selección de Vehículo</span>
            </h2>
            <p className="text-xs text-ink-subtle mt-0.5">
              Elegí la categoría y porte de tu vehículo para el servicio
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-3.5 py-1.5 rounded-full border border-brand-500/25 shadow-sm">
          Tarifa Fija
        </span>
      </div>

      {/* Selector de Categoría (5 Tarjetas) */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 inline-block" />
            Categoría del Vehículo
          </label>
          <span className="text-[11px] text-ink-subtle font-medium">
            Tarifa base y tiempo estimado
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {vehicleTypes.map((type) => {
            const cfg = VEHICLE_CONFIG[type];
            const isSelected = normalizeVehicleType(selectedType) === type;

            return (
              <motion.button
                key={type}
                type="button"
                whileHover={{ scale: 1.025, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleCategoryClick(type)}
                className={`p-5 rounded-2xl border text-left transition-colors duration-300 relative group flex flex-col justify-between min-h-[135px] cursor-pointer ${
                  isSelected
                    ? 'border-brand-400 bg-gradient-to-b from-brand-500/25 via-brand-600/15 to-surface-sunken/90 text-ink ring-1 ring-brand-400/50 shadow-xl shadow-brand-500/20'
                    : 'border-line bg-surface-sunken/60 text-ink-muted hover:border-brand-400/40 hover:bg-surface/60 hover:text-ink'
                }`}
              >
                <div className="flex items-start justify-between w-full">
                  <motion.div
                    animate={
                      isSelected
                        ? { scale: [1, 1.22, 0.95, 1], rotate: [0, -10, 8, 0] }
                        : { scale: 1, rotate: 0 }
                    }
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                      isSelected
                        ? 'bg-gradient-to-tr from-brand-400 to-brand-500 text-slate-950 shadow-lg shadow-brand-500/30'
                        : 'bg-ink/[0.05] text-ink-muted group-hover:text-brand-300 group-hover:bg-brand-500/10'
                    }`}
                  >
                    {renderVehicleIcon(type, false)}
                  </motion.div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-ink/[0.06] text-ink-muted border border-line inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-brand-400" />
                      {cfg.durationHours} hs
                    </span>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        className="w-6 h-6 rounded-full bg-brand-400 text-slate-950 flex items-center justify-center text-xs font-black shadow-md shadow-brand-400/40"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </motion.span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-base font-bold leading-tight text-ink">
                    {cfg.label}
                  </div>
                  <div className="text-xs text-ink-subtle mt-0.5">
                    {cfg.sublabel}
                  </div>
                  <div className="text-base font-black text-brand-400 mt-2.5">
                    ${cfg.price.toLocaleString('es-AR')}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

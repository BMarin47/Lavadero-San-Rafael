'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Car, CarFront, Truck, Bus, Check, Clock } from 'lucide-react';
import {
  VEHICLE_CONFIG,
  VehicleCategoryType as VehicleType,
  normalizeVehicleType,
} from '@/lib/config';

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
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
              Categoría y Tamaño
            </span>
            <span className="text-xs text-brand-400 font-semibold">
              Tarifa base • Tiempo est.
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {vehicleTypes.map((type, idx) => {
              const cfg = VEHICLE_CONFIG[type];
              const isSelected = normalizeVehicleType(selectedType) === type;
              const isLastOdd =
                vehicleTypes.length % 2 === 1 && idx === vehicleTypes.length - 1;

              return (
                <motion.button
                  key={type}
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleCategoryClick(type)}
                  className={`min-h-[7.5rem] py-3 px-2 rounded-ui border text-center transition-colors duration-200 relative flex flex-col items-center justify-center cursor-pointer ${
                    isLastOdd ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    isSelected
                      ? 'border-brand-400 bg-gradient-to-b from-brand-500/25 to-brand-600/15 text-ink ring-1 ring-brand-400/50 shadow-md shadow-brand-500/20'
                      : 'border-line bg-surface-sunken/60 text-ink-muted hover:border-brand-400/30 hover:bg-surface/50'
                  }`}
                >
                  <motion.div
                    animate={
                      isSelected
                        ? { scale: [1, 1.25, 0.95, 1], rotate: [0, -8, 8, 0] }
                        : { scale: 1, rotate: 0 }
                    }
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className={`p-1 rounded-lg mb-0.5 ${
                      isSelected ? 'text-brand-400' : 'text-ink-subtle'
                    }`}
                  >
                    {renderVehicleIcon(type, true)}
                  </motion.div>
                  <div className="text-sm font-bold leading-tight text-ink">
                    {cfg.label}
                  </div>
                  <div className="text-xs text-ink-subtle leading-tight mt-0.5">
                    {cfg.sublabel}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 mt-1">
                    <span className="text-sm font-bold text-brand-300">
                      ${cfg.price.toLocaleString('es-AR')}
                    </span>
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-ink/[0.06] text-ink-muted border border-line inline-flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5 text-brand-400" />
                      {cfg.durationHours} hs
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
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

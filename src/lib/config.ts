/**
 * SINGLE SOURCE OF TRUTH — Configuración Central del Lavadero San Rafael
 * Centraliza identidad de marca, contactos, URLs, rutas, categorías de vehículos,
 * tarifas, duraciones en minutos y cálculos matemáticos de bloques horarios.
 */

export type VehicleCategoryType =
  | 'CAR'
  | 'SUV'
  | 'PICKUP'
  | 'LARGE_PICKUP'
  | 'UTILITY';

export type PlanCode = 'PLATA' | 'ORO' | 'PLATINO';
export type ServiceMode = 'INDIVIDUAL' | 'SUBSCRIPTION';

export const BRAND_CONFIG = {
  name: (() => {
    const raw = process.env.NEXT_PUBLIC_BRAND_NAME?.trim();
    if (!raw || raw.toLowerCase().includes('aquashine')) {
      return 'Lavadero San Rafael';
    }
    return raw;
  })(),
  shortName: 'Lavadero',
  city: 'San Rafael',
  province: 'Mendoza',
  fullLocation: 'San Rafael, Mendoza',
  tagline: 'Detailing & Lavado Vehicular',
  initials: 'LSR',
  statementDescriptor: 'LAVADERO RAFAEL', // Máximo 16 caracteres para Mercado Pago
  siteUrl: (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    'https://lavadero-san-rafael.vercel.app'
  ).replace(/\/$/, ''),
  domain: 'lavadero-san-rafael.vercel.app',
  whatsappNumber:
    (process.env.NEXT_PUBLIC_LAVADERO_WHATSAPP || '5492604654255').replace(
      /\D/g,
      ''
    ) || '5492604654255',
  whatsappDisplay:
    process.env.NEXT_PUBLIC_LAVADERO_WHATSAPP?.trim() || '+54 9 260 465-4255',
  notificationEmail:
    process.env.NOTIFICATION_EMAIL?.trim() || 'bruno.marin.soporte@gmail.com',
  superAdminEmails: ['bruno.marin.soporte@gmail.com'] as const,
  vapidSubject:
    process.env.VAPID_SUBJECT?.trim() || 'mailto:bruno.marin.soporte@gmail.com',
  cashDiscountRate: 0.05,
  businessHoursText:
    'Horarios: Lunes a Viernes de 09:00 a 13:00 y 16:00 a 20:00 hs • Sábados de 09:00 a 13:00 hs • Domingos cerrado',
} as const;

export const ROUTES_CONFIG = {
  publicRoutes: [
    '/',
    '/qr',
    '/login',
    '/register',
    '/reserva-exitosa',
    '/auth/callback',
  ] as const,
  protectedRoutes: ['/admin', '/dashboard'] as const,
  adminRoutes: ['/admin'] as const,
} as const;

export interface VehicleCategoryDefinition {
  code: VehicleCategoryType;
  label: string;
  sublabel: string;
  checkoutTitle: string;
  emailTitle: string;
  price: number;
  durationMinutes: number;
  durationHours: number;
  weekdayStartTimes: readonly string[];
  saturdayStartTimes: readonly string[];
}

/**
 * Definición canónica de categorías de vehículos:
 * - Auto (CAR): 120 min (2 hs) -> $25.000
 * - SUV (SUV): 120 min (2 hs) -> $29.500
 * - Camioneta (PICKUP): 180 min (3 hs) -> $35.000
 * - Camioneta Grande (LARGE_PICKUP): 240 min (4 hs) -> $41.000
 * - Trafic / Utilitario (UTILITY): 240 min (4 hs) -> $48.000
 */
export const VEHICLE_CATEGORIES_CONFIG: Record<
  VehicleCategoryType,
  VehicleCategoryDefinition
> = {
  CAR: {
    code: 'CAR',
    label: 'Auto',
    sublabel: 'Hatchback / Sedán',
    checkoutTitle: 'Auto (Hatchback / Sedán)',
    emailTitle: 'Auto (Hatchback / Sedán - 2 hs)',
    price: 25000,
    durationMinutes: 120,
    durationHours: 2,
    weekdayStartTimes: ['09:00', '11:00', '16:00', '18:00'],
    saturdayStartTimes: ['09:00', '11:00'],
  },
  SUV: {
    code: 'SUV',
    label: 'SUV',
    sublabel: 'Cross / Monovolumen',
    checkoutTitle: 'SUV / Monovolumen',
    emailTitle: 'SUV / Monovolumen (2 hs)',
    price: 29500,
    durationMinutes: 120,
    durationHours: 2,
    weekdayStartTimes: ['09:00', '11:00', '16:00', '18:00'],
    saturdayStartTimes: ['09:00', '11:00'],
  },
  PICKUP: {
    code: 'PICKUP',
    label: 'Camioneta',
    sublabel: 'Pick-up Estándar',
    checkoutTitle: 'Camioneta (Amarok / Hilux / Ranger)',
    emailTitle: 'Camioneta / Pick-Up Estándar (3 hs)',
    price: 35000,
    durationMinutes: 180,
    durationHours: 3,
    weekdayStartTimes: ['09:00', '16:00'],
    saturdayStartTimes: ['09:00'],
  },
  LARGE_PICKUP: {
    code: 'LARGE_PICKUP',
    label: 'Camioneta Grande',
    sublabel: 'RAM / F-150 / Full-Size',
    checkoutTitle: 'Camioneta Grande (RAM / F-150 / Full-Size)',
    emailTitle: 'Camioneta Grande (RAM / F-150 / Full-Size - 4 hs)',
    price: 41000,
    durationMinutes: 240,
    durationHours: 4,
    weekdayStartTimes: ['09:00', '16:00'],
    saturdayStartTimes: ['09:00'],
  },
  UTILITY: {
    code: 'UTILITY',
    label: 'Trafic / Utilitario',
    sublabel: 'Furgón / Combi / Van',
    checkoutTitle: 'Trafic / Utilitario (Furgón / Combi / Van)',
    emailTitle: 'Trafic / Utilitario (Furgón / Combi / Van - 4 hs)',
    price: 48000,
    durationMinutes: 240,
    durationHours: 4,
    weekdayStartTimes: ['09:00', '16:00'],
    saturdayStartTimes: ['09:00'],
  },
};

export const VEHICLE_CONFIG: Record<
  VehicleCategoryType,
  {
    label: string;
    sublabel: string;
    price: number;
    durationHours: number;
    durationMinutes: number;
  }
> = {
  CAR: {
    label: VEHICLE_CATEGORIES_CONFIG.CAR.label,
    sublabel: VEHICLE_CATEGORIES_CONFIG.CAR.sublabel,
    price: VEHICLE_CATEGORIES_CONFIG.CAR.price,
    durationHours: VEHICLE_CATEGORIES_CONFIG.CAR.durationHours,
    durationMinutes: VEHICLE_CATEGORIES_CONFIG.CAR.durationMinutes,
  },
  SUV: {
    label: VEHICLE_CATEGORIES_CONFIG.SUV.label,
    sublabel: VEHICLE_CATEGORIES_CONFIG.SUV.sublabel,
    price: VEHICLE_CATEGORIES_CONFIG.SUV.price,
    durationHours: VEHICLE_CATEGORIES_CONFIG.SUV.durationHours,
    durationMinutes: VEHICLE_CATEGORIES_CONFIG.SUV.durationMinutes,
  },
  PICKUP: {
    label: VEHICLE_CATEGORIES_CONFIG.PICKUP.label,
    sublabel: VEHICLE_CATEGORIES_CONFIG.PICKUP.sublabel,
    price: VEHICLE_CATEGORIES_CONFIG.PICKUP.price,
    durationHours: VEHICLE_CATEGORIES_CONFIG.PICKUP.durationHours,
    durationMinutes: VEHICLE_CATEGORIES_CONFIG.PICKUP.durationMinutes,
  },
  LARGE_PICKUP: {
    label: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.label,
    sublabel: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.sublabel,
    price: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.price,
    durationHours: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.durationHours,
    durationMinutes: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.durationMinutes,
  },
  UTILITY: {
    label: VEHICLE_CATEGORIES_CONFIG.UTILITY.label,
    sublabel: VEHICLE_CATEGORIES_CONFIG.UTILITY.sublabel,
    price: VEHICLE_CATEGORIES_CONFIG.UTILITY.price,
    durationHours: VEHICLE_CATEGORIES_CONFIG.UTILITY.durationHours,
    durationMinutes: VEHICLE_CATEGORIES_CONFIG.UTILITY.durationMinutes,
  },
};

export const BASE_PRICES: Record<VehicleCategoryType, number> = {
  CAR: VEHICLE_CATEGORIES_CONFIG.CAR.price,
  SUV: VEHICLE_CATEGORIES_CONFIG.SUV.price,
  PICKUP: VEHICLE_CATEGORIES_CONFIG.PICKUP.price,
  LARGE_PICKUP: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.price,
  UTILITY: VEHICLE_CATEGORIES_CONFIG.UTILITY.price,
};

export const VEHICLE_TYPE_LABELS: Record<VehicleCategoryType, string> = {
  CAR: VEHICLE_CATEGORIES_CONFIG.CAR.label,
  SUV: VEHICLE_CATEGORIES_CONFIG.SUV.label,
  PICKUP: VEHICLE_CATEGORIES_CONFIG.PICKUP.label,
  LARGE_PICKUP: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.label,
  UTILITY: VEHICLE_CATEGORIES_CONFIG.UTILITY.label,
};

export const VEHICLE_CHECKOUT_TITLES: Record<VehicleCategoryType, string> = {
  CAR: VEHICLE_CATEGORIES_CONFIG.CAR.checkoutTitle,
  SUV: VEHICLE_CATEGORIES_CONFIG.SUV.checkoutTitle,
  PICKUP: VEHICLE_CATEGORIES_CONFIG.PICKUP.checkoutTitle,
  LARGE_PICKUP: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.checkoutTitle,
  UTILITY: VEHICLE_CATEGORIES_CONFIG.UTILITY.checkoutTitle,
};

export const VEHICLE_EMAIL_TITLES: Record<VehicleCategoryType, string> = {
  CAR: VEHICLE_CATEGORIES_CONFIG.CAR.emailTitle,
  SUV: VEHICLE_CATEGORIES_CONFIG.SUV.emailTitle,
  PICKUP: VEHICLE_CATEGORIES_CONFIG.PICKUP.emailTitle,
  LARGE_PICKUP: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.emailTitle,
  UTILITY: VEHICLE_CATEGORIES_CONFIG.UTILITY.emailTitle,
};

export interface PlanDetail {
  code: PlanCode;
  name: string;
  washes: number;
  prices: Record<VehicleCategoryType, { price: number; orig: number }>;
  features: string[];
  badge?: string;
  isPopular?: boolean;
}

export const PLANS_CATALOG: PlanDetail[] = [
  {
    code: 'PLATA',
    name: 'Plan Plata',
    washes: 2,
    prices: {
      CAR: { price: 41000, orig: VEHICLE_CATEGORIES_CONFIG.CAR.price * 2 },
      SUV: { price: 48500, orig: VEHICLE_CATEGORIES_CONFIG.SUV.price * 2 },
      PICKUP: { price: 58000, orig: VEHICLE_CATEGORIES_CONFIG.PICKUP.price * 2 },
      LARGE_PICKUP: {
        price: 68500,
        orig: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.price * 2,
      },
      UTILITY: { price: 80500, orig: VEHICLE_CATEGORIES_CONFIG.UTILITY.price * 2 },
    },
    features: [
      '2 lavados completos al mes',
      'Cera rápida protectora hidrofóbica',
      'Aspirado completo y desinfección',
    ],
  },
  {
    code: 'ORO',
    name: 'Plan Oro',
    washes: 3,
    prices: {
      CAR: { price: 59000, orig: VEHICLE_CATEGORIES_CONFIG.CAR.price * 3 },
      SUV: { price: 70500, orig: VEHICLE_CATEGORIES_CONFIG.SUV.price * 3 },
      PICKUP: { price: 84500, orig: VEHICLE_CATEGORIES_CONFIG.PICKUP.price * 3 },
      LARGE_PICKUP: {
        price: 100000,
        orig: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.price * 3,
      },
      UTILITY: {
        price: 118000,
        orig: VEHICLE_CATEGORIES_CONFIG.UTILITY.price * 3,
      },
    },
    features: [
      '3 lavados completos al mes',
      'Cera de alta durabilidad + sellado',
      'Hidratación de plásticos int/ext',
      'Retiro y entrega a domicilio bonificado',
    ],
    badge: 'Más Elegido',
    isPopular: true,
  },
  {
    code: 'PLATINO',
    name: 'Plan Platino VIP',
    washes: 4,
    prices: {
      CAR: { price: 78000, orig: VEHICLE_CATEGORIES_CONFIG.CAR.price * 4 },
      SUV: { price: 93000, orig: VEHICLE_CATEGORIES_CONFIG.SUV.price * 4 },
      PICKUP: {
        price: 112000,
        orig: VEHICLE_CATEGORIES_CONFIG.PICKUP.price * 4,
      },
      LARGE_PICKUP: {
        price: 132000,
        orig: VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.price * 4,
      },
      UTILITY: {
        price: 156000,
        orig: VEHICLE_CATEGORIES_CONFIG.UTILITY.price * 4,
      },
    },
    features: [
      '4 lavados completos al mes',
      'Todos los beneficios del Plan Oro',
      '1 limpieza profunda de tapizados por ciclo',
      'Atención prioritaria y delivery incluido',
    ],
    badge: 'Detallado VIP',
  },
];

export const PLANS_PRICES: Record<PlanCode, Record<VehicleCategoryType, number>> = {
  PLATA: {
    CAR: PLANS_CATALOG[0].prices.CAR.price,
    SUV: PLANS_CATALOG[0].prices.SUV.price,
    PICKUP: PLANS_CATALOG[0].prices.PICKUP.price,
    LARGE_PICKUP: PLANS_CATALOG[0].prices.LARGE_PICKUP.price,
    UTILITY: PLANS_CATALOG[0].prices.UTILITY.price,
  },
  ORO: {
    CAR: PLANS_CATALOG[1].prices.CAR.price,
    SUV: PLANS_CATALOG[1].prices.SUV.price,
    PICKUP: PLANS_CATALOG[1].prices.PICKUP.price,
    LARGE_PICKUP: PLANS_CATALOG[1].prices.LARGE_PICKUP.price,
    UTILITY: PLANS_CATALOG[1].prices.UTILITY.price,
  },
  PLATINO: {
    CAR: PLANS_CATALOG[2].prices.CAR.price,
    SUV: PLANS_CATALOG[2].prices.SUV.price,
    PICKUP: PLANS_CATALOG[2].prices.PICKUP.price,
    LARGE_PICKUP: PLANS_CATALOG[2].prices.LARGE_PICKUP.price,
    UTILITY: PLANS_CATALOG[2].prices.UTILITY.price,
  },
};

/**
 * Convierte una hora en formato "HH:mm" a minutos totales desde las 00:00.
 */
export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

/**
 * Convierte minutos totales desde las 00:00 a formato "HH:mm".
 */
export function minutesToTime(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Calcula matemáticamente el horario de finalización:
 * hora_inicio (en minutos) + duracion_servicio_en_minutos -> "HH:mm"
 * Ejemplo: "18:00" (1080 min) + 120 min = 1200 min -> "20:00".
 */
export function calculateEndTimeFromMinutes(
  startTime: string,
  durationMinutes: number
): string {
  const startMins = timeToMinutes(startTime);
  return minutesToTime(startMins + durationMinutes);
}

/**
 * Calcula el precio final aplicando descuento por pago en efectivo/transferencia si corresponde.
 */
export function calculateBookingPrice(
  vehicleType: VehicleCategoryType,
  paymentMethod: 'MERCADO_PAGO' | 'CASH' = 'MERCADO_PAGO'
): number {
  const basePrice =
    VEHICLE_CATEGORIES_CONFIG[vehicleType]?.price ??
    VEHICLE_CATEGORIES_CONFIG.CAR.price;
  if (paymentMethod === 'CASH') {
    return Math.round(basePrice * (1 - BRAND_CONFIG.cashDiscountRate));
  }
  return basePrice;
}

export interface SlotAvailability {
  startTime: string;
  endTime: string;
  totalCapacity: number;
  bookedCount: number;
  remainingCapacity: number;
  isAvailable: boolean;
}

export const AGENDA_CERRADA = false;
export const AGENDA_CERRADA_MENSAJE = '';

export const ARGENTINA_TIMEZONE = 'America/Argentina/Mendoza';
export const ARGENTINA_OFFSET = '-03:00';

/**
 * AGENDA DE RESERVAS
 * - Lista VACÍA  -> agenda abierta: lunes a sábado, desde hoy hasta BOOKING_WINDOW_DAYS días,
 *   respetando domingos cerrados, feriados y BLOCKED_BOOKING_DATES.
 * - Lista CON FECHAS -> solo se aceptan esas fechas (modo "fechas especiales").
 *   Si se cargan fechas, actualizar también ALLOWED_BOOKING_DATES_MESSAGE.
 */
export const ALLOWED_BOOKING_DATES: readonly string[] = [];

/** Cuántos días hacia adelante se puede reservar con la agenda abierta */
export const BOOKING_WINDOW_DAYS = 30;

export const ALLOWED_BOOKING_DATES_MESSAGE =
  'Esta fecha no está disponible. Podés reservar de lunes a sábado dentro de los próximos 30 días.';

/**
 * Devuelve la fecha actual (o de un Date dado) en formato YYYY-MM-DD
 * respetando estrictamente la zona horaria America/Argentina/Mendoza (UTC-3).
 */
export function getArgentinaDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ARGENTINA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Devuelve los minutos transcurridos del día en hora local de America/Argentina/Mendoza (UTC-3).
 */
export function getArgentinaMinutesOfDay(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: ARGENTINA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return hour * 60 + minute;
}

/**
 * Obtiene el día de la semana (0 = Domingo ... 6 = Sábado) en Argentina (UTC-3)
 * usando mediodía local (-03:00) para evitar desfases de un día.
 */
export function getDayOfWeekInArgentina(dateString: string): number | undefined {
  if (!dateString) return undefined;
  const trimmed = dateString.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return undefined;
  const dateObj = new Date(`${trimmed}T12:00:00${ARGENTINA_OFFSET}`);
  if (isNaN(dateObj.getTime())) return undefined;
  return dateObj.getUTCDay();
}

export const MAX_CAPACITY_PER_SLOT = 1;

export const BLOCKED_BOOKING_DATES: readonly string[] = [];

export function isBlockedBookingDate(dateString: string): boolean {
  if (!dateString) return false;
  return BLOCKED_BOOKING_DATES.includes(dateString.trim());
}

/** Suma días a una fecha YYYY-MM-DD (calculado a mediodía de Mendoza para evitar desfases). */
export function addDaysToDateString(dateString: string, days: number): string {
  const base = new Date(`${dateString}T12:00:00${ARGENTINA_OFFSET}`);
  return getArgentinaDateString(new Date(base.getTime() + days * 24 * 60 * 60 * 1000));
}

export function isAllowedBookingDate(dateString: string): boolean {
  if (!dateString) return false;
  const trimmed = dateString.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  if (isBlockedBookingDate(trimmed)) return false;

  // Modo "fechas especiales": solo las fechas de la lista
  if (ALLOWED_BOOKING_DATES.length > 0) {
    return ALLOWED_BOOKING_DATES.includes(trimmed);
  }

  // Modo "agenda abierta": lunes a sábado, desde hoy hasta BOOKING_WINDOW_DAYS
  const dayOfWeek = getDayOfWeekInArgentina(trimmed);
  if (dayOfWeek === undefined || dayOfWeek === 0) return false;
  const today = getArgentinaDateString();
  return trimmed >= today && trimmed <= addDaysToDateString(today, BOOKING_WINDOW_DAYS);
}

/**
 * Genera dinámicamente bloques horarios calculando la hora de fin mediante:
 * inicio (en minutos) + duracion_en_minutos
 */
export function buildSlotsFromStartTimes(
  startTimes: readonly string[],
  durationMinutes: number
): { startTime: string; endTime: string }[] {
  return startTimes.map((startTime) => ({
    startTime,
    endTime: calculateEndTimeFromMinutes(startTime, durationMinutes),
  }));
}

export const WEEKDAY_SLOTS = buildSlotsFromStartTimes(
  VEHICLE_CATEGORIES_CONFIG.CAR.weekdayStartTimes,
  VEHICLE_CATEGORIES_CONFIG.CAR.durationMinutes
);

export const SATURDAY_SLOTS = buildSlotsFromStartTimes(
  VEHICLE_CATEGORIES_CONFIG.CAR.saturdayStartTimes,
  VEHICLE_CATEGORIES_CONFIG.CAR.durationMinutes
);

export const PICKUP_SLOTS = buildSlotsFromStartTimes(
  VEHICLE_CATEGORIES_CONFIG.PICKUP.weekdayStartTimes,
  VEHICLE_CATEGORIES_CONFIG.PICKUP.durationMinutes
);

export const LARGE_VEHICLE_SLOTS = buildSlotsFromStartTimes(
  VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.weekdayStartTimes,
  VEHICLE_CATEGORIES_CONFIG.LARGE_PICKUP.durationMinutes
);

/**
 * Determina si el vehículo corresponde a "Trafic / Utilitario" (UTILITY - 4 hs).
 */
export function isUtilityVehicle(vehicleType?: unknown): boolean {
  if (!vehicleType) return false;
  const str = String(vehicleType).trim().toLowerCase();
  return (
    str === 'utility' ||
    str === 'trafic' ||
    str === 'traffic' ||
    str === 'utilitario' ||
    str === 'trafic / utilitario' ||
    str === 'trafic/utilitario' ||
    str === 'furgon' ||
    str === 'furgón' ||
    str === 'combi' ||
    str === 'van' ||
    str.includes('trafic') ||
    str.includes('traffic') ||
    str.includes('utilitario') ||
    str.includes('utility') ||
    str.includes('furgon') ||
    str.includes('furgón')
  );
}

/**
 * Determina si el vehículo corresponde a "Camioneta Grande" (LARGE_PICKUP - 4 hs).
 */
export function isLargePickupVehicle(vehicleType?: unknown): boolean {
  if (!vehicleType) return false;
  const str = String(vehicleType).trim().toLowerCase();
  return (
    str === 'large_pickup' ||
    str === 'large-pickup' ||
    str === 'largepickup' ||
    str === 'camioneta grande' ||
    str === 'camioneta_grande' ||
    str === 'camioneta-grande' ||
    str.includes('large_pickup') ||
    str.includes('large-pickup') ||
    str.includes('camioneta grande') ||
    str.includes('camioneta_grande')
  );
}

/**
 * Determina si el vehículo pertenece a las categorías de gran porte (4 horas de lavado):
 * "Camioneta Grande" (LARGE_PICKUP) o "Trafic / Utilitario" (UTILITY).
 */
export function isLargeVehicle(vehicleType?: unknown): boolean {
  return isLargePickupVehicle(vehicleType) || isUtilityVehicle(vehicleType);
}

/**
 * Determina si el tipo de vehículo corresponde a Camioneta estándar (PICKUP - 3 hs)
 */
export function isPickupVehicle(vehicleType?: unknown): boolean {
  if (!vehicleType) return false;
  if (isLargePickupVehicle(vehicleType) || isUtilityVehicle(vehicleType)) {
    return false;
  }
  const str = String(vehicleType).trim().toLowerCase();
  return (
    str === 'pickup' ||
    str === 'pick-up' ||
    str === 'pick_up' ||
    str === 'camioneta' ||
    str === 'truck' ||
    str.includes('pickup') ||
    str.includes('camioneta') ||
    str.includes('truck')
  );
}

/**
 * Normaliza cualquier variante de ID o nombre de vehículo a los tipos estándar:
 * ('CAR' | 'SUV' | 'PICKUP' | 'LARGE_PICKUP' | 'UTILITY').
 */
export function normalizeVehicleType(vehicleType?: unknown): VehicleCategoryType {
  if (isUtilityVehicle(vehicleType)) return 'UTILITY';
  if (isLargePickupVehicle(vehicleType)) return 'LARGE_PICKUP';
  if (isPickupVehicle(vehicleType)) return 'PICKUP';
  if (!vehicleType) return 'CAR';
  const str = String(vehicleType).trim().toLowerCase();
  if (str === 'suv' || str.includes('suv')) return 'SUV';
  return 'CAR';
}

/**
 * Devuelve la duración estimada de lavado en minutos según el tipo de vehículo.
 */
export function getVehicleDurationMinutes(vehicleType?: unknown): number {
  const normalized = normalizeVehicleType(vehicleType);
  return VEHICLE_CATEGORIES_CONFIG[normalized]?.durationMinutes ?? 120;
}

/**
 * Devuelve la duración estimada de lavado en horas según el tipo de vehículo.
 */
export function getVehicleDurationHours(vehicleType?: unknown): number {
  const normalized = normalizeVehicleType(vehicleType);
  return VEHICLE_CATEGORIES_CONFIG[normalized]?.durationHours ?? 2;
}

/**
 * Calcula la hora de finalización exacta dinámicamente sumando los minutos correspondientes a la categoría del vehículo.
 */
export function calculateSlotEndTime(startTime: string, vehicleType?: unknown): string {
  const durationMinutes = getVehicleDurationMinutes(vehicleType);
  return calculateEndTimeFromMinutes(startTime, durationMinutes);
}

/**
 * Obtiene los bloques horarios correspondientes al tipo de vehículo y día de la semana.
 */
export function getAllowedSlotsForVehicle(
  vehicleType?: unknown,
  dayOfWeek?: number
): { startTime: string; endTime: string }[] {
  const normalized = normalizeVehicleType(vehicleType);
  const isSaturday = dayOfWeek === 6;
  const config = VEHICLE_CATEGORIES_CONFIG[normalized];
  const startTimes = isSaturday ? config.saturdayStartTimes : config.weekdayStartTimes;

  return buildSlotsFromStartTimes(startTimes, config.durationMinutes);
}

/**
 * Extrae las horas de inicio y fin en minutos de un string de horario o rango.
 */
export function parseTimeInterval(
  timeStr: string,
  fallbackDurationMinutes: number = 120
): { start: number; end: number } | null {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const matches = Array.from(timeStr.matchAll(/(\d{1,2}):(\d{2})/g));
  if (matches.length === 0) return null;

  const start = parseInt(matches[0][1], 10) * 60 + parseInt(matches[0][2], 10);
  let end: number;

  if (matches.length >= 2) {
    end = parseInt(matches[1][1], 10) * 60 + parseInt(matches[1][2], 10);
  } else {
    end = start + fallbackDurationMinutes;
  }

  return { start, end };
}

/**
 * Determina si dos cadenas de horarios se solapan en el tiempo (Time Overlap):
 * Condición matemática estricta: startA < endB && endA > startB
 */
export function areTimeSlotsOverlapping(
  slotA: string,
  slotB: string,
  fallbackDurationMinutes: number = 120
): boolean {
  const intervalA = parseTimeInterval(slotA, fallbackDurationMinutes);
  const intervalB = parseTimeInterval(slotB, fallbackDurationMinutes);

  if (!intervalA || !intervalB) return false;

  return intervalA.start < intervalB.end && intervalA.end > intervalB.start;
}

export const checkTimeOverlap = areTimeSlotsOverlapping;
export const isTimeOverlap = areTimeSlotsOverlapping;
export const hasTimeOverlap = areTimeSlotsOverlapping;

/**
 * Resuelve el nombre legible en español de cualquier código o descripción de vehículo.
 */
export function resolveVehicleDisplayName(
  vehicleTypeOrLabel?: string | null,
  vehicleModel?: string | null
): string {
  if (vehicleTypeOrLabel) {
    const trimmed = vehicleTypeOrLabel.trim();
    const typeMap = VEHICLE_TYPE_LABELS as Record<string, string>;
    if (typeMap[trimmed]) {
      const label = typeMap[trimmed];
      if (
        vehicleModel &&
        vehicleModel.trim() &&
        vehicleModel.trim().toLowerCase() !== label.toLowerCase()
      ) {
        return `${label} - ${vehicleModel.trim()}`;
      }
      return label;
    }
    const normalized = normalizeVehicleType(trimmed);
    if (
      ['car', 'suv', 'pickup', 'large_pickup', 'utility'].includes(
        trimmed.toLowerCase()
      )
    ) {
      const label = typeMap[normalized] || trimmed;
      if (
        vehicleModel &&
        vehicleModel.trim() &&
        vehicleModel.trim().toLowerCase() !== label.toLowerCase()
      ) {
        return `${label} - ${vehicleModel.trim()}`;
      }
      return label;
    }
    return trimmed;
  }
  return vehicleModel?.trim() || 'Vehículo';
}


/**
 * Formatea una fecha (YYYY-MM-DD, ISO o Date) al estándar visual de Argentina (DD-MM-YYYY).
 * Utiliza split('-').reverse().join('-') para evitar desfases de huso horario (UTC vs UTC-3).
 * Ejemplo: '2026-11-14' -> '14-11-2026'
 */
export function formatDateToAR(dateInput?: string | Date | null): string {
  if (!dateInput) return '';
  if (dateInput instanceof Date) {
    return getArgentinaDateString(dateInput).split('-').reverse().join('-');
  }
  const clean = String(dateInput).trim();
  // Formato YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return clean.split('-').reverse().join('-');
  }
  // Formato YYYY/MM/DD
  if (/^\d{4}\/\d{2}\/\d{2}$/.test(clean)) {
    return clean.split('/').reverse().join('-');
  }
  // Formato ISO con hora (ej: 2026-11-14T...)
  if (clean.includes('T')) {
    const onlyDate = clean.split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(onlyDate)) {
      return onlyDate.split('-').reverse().join('-');
    }
  }
  return clean;
}

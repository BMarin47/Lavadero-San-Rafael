import { prisma } from '../prisma';
import {
  ScheduleService,
  normalizeVehicleType,
  areTimeSlotsOverlapping,
} from './schedule.service';
import { MercadoPagoService } from './mercadopago.service';
import {
  BASE_PRICES,
  PLANS_PRICES,
  calculateBookingPrice,
  VEHICLE_TYPE_LABELS,
  BRAND_CONFIG,
  formatDateToAR,
  VehicleCategoryType,
  isAllowedBookingDate,
  ALLOWED_BOOKING_DATES_MESSAGE,
} from '@/lib/config';

export { BASE_PRICES, VEHICLE_TYPE_LABELS };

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
      if (vehicleModel && vehicleModel.trim() && vehicleModel.trim().toLowerCase() !== label.toLowerCase()) {
        return `${label} - ${vehicleModel.trim()}`;
      }
      return label;
    }
    const normalized = normalizeVehicleType(trimmed);
    // Si pasaron un código en minúscula como 'large_pickup' o 'utility'
    if (
      ['car', 'suv', 'pickup', 'large_pickup', 'utility'].includes(
        trimmed.toLowerCase()
      )
    ) {
      const label = typeMap[normalized] || trimmed;
      if (vehicleModel && vehicleModel.trim() && vehicleModel.trim().toLowerCase() !== label.toLowerCase()) {
        return `${label} - ${vehicleModel.trim()}`;
      }
      return label;
    }
    return trimmed;
  }
  return vehicleModel?.trim() || 'Vehículo';
}

// Número de atención del lavadero (Configurable por variable de entorno o fallback)
export const DEFAULT_LAVADERO_PHONE =
  process.env.NEXT_PUBLIC_LAVADERO_WHATSAPP || BRAND_CONFIG.whatsappDisplay;

/**
 * Sanitiza cualquier formato de número telefónico (ej: '+54 9 2604 61-4537', '2604 61-4537', '0260-4614537')
 * asegurando la combinación correcta del código de país y móvil de Argentina (549)
 * y eliminando estrictamente espacios, guiones, signos +, paréntesis y caracteres especiales con regex,
 * retornando exclusivamente un string continuo de dígitos numéricos para la URL de wa.me (ej: '5492604614537').
 */
export function sanitizeWhatsAppPhone(phone: string): string {
  if (!phone) return '';
  // 1. Extraer exclusivamente los dígitos eliminando cualquier caracter no numérico
  let digits = phone.replace(/\D/g, '');
  if (!digits) return '';

  // 2. Si ya contiene el código internacional de Argentina y móvil (549...)
  if (digits.startsWith('549')) {
    return digits;
  }
  // 3. Si contiene el código de país sin el 9 (ej: 54 260...), quitar el 54 para anteponer 549
  if (digits.startsWith('54')) {
    digits = digits.slice(2);
  }
  // 4. Quitar ceros a la izquierda (código de área interurbano, ej: 0260 -> 260)
  digits = digits.replace(/^0+/, '');

  // 5. Combinar el prefijo oficial de Argentina para WhatsApp: 549 + números ingresados
  const combined = `549${digits}`;

  // 6. Limpieza final con regex para garantizar 100% que sea un string continuo numérico
  return combined.replace(/\D/g, '');
}

export interface CreateBookingDTO {
  userEmail: string;
  userFullName: string;
  userPhone: string;
  vehicleType: VehicleCategoryType;
  vehicleBrand: string;
  vehicleModel: string;
  appointmentDate: string; // YYYY-MM-DD
  startTime: string;       // "09:00"
  endTime: string;         // "11:00" | "12:00" | "13:00" | "19:00" | "20:00"
  serviceMode: 'INDIVIDUAL' | 'SUBSCRIPTION';
  subscriptionPlanCode?: 'PLATA' | 'ORO' | 'PLATINO';
  paymentMethod: 'MERCADO_PAGO' | 'CASH';
  homeDeliveryRequested?: boolean;
  deliveryAddress?: string;
  notes?: string;
}

/**
 * Genera dinámicamente la URL de WhatsApp (wa.me) con el mensaje prearmado
 * y el número de teléfono del usuario dinámicamente sanitizado y combinado con +54 9.
 */
export function generateWhatsAppBookingUrl(params: {
  lavaderoPhone?: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  vehicleType: string;
  vehicleModel: string;
  serviceDescription: string;
  paymentMethod: string;
  amount: number;
  userName: string;
  userPhone: string;
  userEmail?: string;
  notes?: string;
  homeDelivery?: boolean;
  deliveryAddress?: string;
}): string {
  // Destino estático al número oficial del lavadero
  const cleanPhone = BRAND_CONFIG.whatsappNumber;

  const paymentText =
    params.paymentMethod === 'MERCADO_PAGO'
      ? 'Mercado Pago (Online)'
      : 'Efectivo o transferencia';

  const vehicleDisplay = resolveVehicleDisplayName(
    params.vehicleType,
    params.vehicleModel
  );

  const lines = [
    `¡Hola Lavadero San Rafael! ${String.fromCodePoint(0x1f44b)}`,
    'Acabo de confirmar una reserva a través de la Web App:',
    '',
    `${String.fromCodePoint(0x1f4c5)} *Fecha:* ${formatDateToAR(params.appointmentDate)}`,
    `${String.fromCodePoint(0x23f0)} *Horario:* ${params.startTime} a ${params.endTime} hs`,
    `${String.fromCodePoint(0x1f697)} *Vehículo:* ${vehicleDisplay}`,
    `${String.fromCodePoint(0x1f9fc)} *Servicio:* ${params.serviceDescription}`,
    `${String.fromCodePoint(0x1f4b0)} *Total a Abonar:* $${params.amount.toLocaleString('es-AR')} ARS (${paymentText})`,
    `${String.fromCodePoint(0x1f464)} *Cliente:* ${params.userName}`,
    `${String.fromCodePoint(0x1f4f1)} *Teléfono:* ${params.userPhone}`,
  ];

  if (params.userEmail) {
    lines.push(`${String.fromCodePoint(0x1f4e7)} *Email:* ${params.userEmail}`);
  }

  if (params.homeDelivery && params.deliveryAddress) {
    lines.push(`${String.fromCodePoint(0x1f69a)} *Retiro y Entrega a Domicilio:* ${params.deliveryAddress}`);
  }

  if (params.notes && params.notes.trim()) {
    lines.push(`${String.fromCodePoint(0x1f4dd)} *Indicaciones:* ${params.notes.trim()}`);
  }

  lines.push('', '¡Muchas gracias! Aguardo la recepción del vehículo.');

  const mensaje = lines.join('\n').normalize('NFC');
  return `https://api.whatsapp.com/send/?phone=${cleanPhone}&text=${encodeURIComponent(mensaje)}&type=phone_number&app_absent=0`;
}

/**
 * Genera la URL de WhatsApp (api.whatsapp.com/send) con el mensaje de aviso de cancelación
 * para notificar al cliente al número de teléfono registrado en el turno.
 */
export function generateWhatsAppCancellationUrl(params: {
  clientPhone?: string | null;
  clientName?: string;
  vehicle?: string;
  date?: string;
  time?: string;
  reason?: string;
}): string {
  const cleanPhone = sanitizeWhatsAppPhone(params.clientPhone || '');
  if (!cleanPhone) return '';

  const vehicleDisplay = resolveVehicleDisplayName(params.vehicle);

  const lines = [
    `Hola ${params.clientName || 'Estimado/a cliente'}, te contactamos de *${BRAND_CONFIG.name}* ${String.fromCodePoint(0x1f697)}${String.fromCodePoint(0x2728)}`,
    '',
    'Te informamos que tu reserva de turno ha sido *CANCELADA* en nuestro sistema:',
    '',
    `${String.fromCodePoint(0x1f697)} *Vehículo:* ${vehicleDisplay}`,
    `${String.fromCodePoint(0x1f4c5)} *Fecha:* ${formatDateToAR(params.date) || '-'}`,
    `${String.fromCodePoint(0x23f0)} *Horario:* ${params.time || '-'}`,
  ];

  if (params.reason) {
    lines.push(`${String.fromCodePoint(0x1f4dd)} *Motivo:* ${params.reason}`);
  }

  lines.push(
    '',
    `Si deseas reprogramar tu lavado para otra fecha u horario disponible, podés hacerlo ingresando a nuestra plataforma web: ${BRAND_CONFIG.siteUrl}/`,
    'O responder directamente a este mensaje para coordinar con nuestro equipo de atención.',
    '',
    '¡Disculpas por las molestias y muchas gracias!'
  );

  const encodedMessage = encodeURIComponent(lines.join('\n').normalize('NFC'));
  return `https://api.whatsapp.com/send/?phone=${cleanPhone}&text=${encodedMessage}&type=phone_number&app_absent=0`;
}


export class BookingService {
  static async createBooking(dto: CreateBookingDTO, appBaseUrl: string) {
    const normalizedVehicleType = normalizeVehicleType(dto.vehicleType);

    if (!isAllowedBookingDate(dto.appointmentDate)) {
      throw new Error(ALLOWED_BOOKING_DATES_MESSAGE);
    }

    // 1. Validar disponibilidad del horario y que no sea feriado ni domingo
    const availability = await ScheduleService.getAvailability(
      dto.appointmentDate,
      normalizedVehicleType
    );
    if (!availability.isOpen) {
      throw new Error(availability.reasonClosed || 'Fecha no disponible para atención.');
    }

    const slotMatch = availability.slots.find(
      (s) => s.startTime === dto.startTime && s.endTime === dto.endTime
    );

    if (!slotMatch) {
      throw new Error('La franja horaria seleccionada no coincide con los turnos autorizados.');
    }

    if (!slotMatch.isAvailable) {
      throw new Error('Lo sentimos, este bloque horario ya completó su capacidad máxima de atención.');
    }

    // 2. Transacción en base de datos
    return await prisma.$transaction(async (tx) => {
      // a. Upsert de Usuario
      const user = await tx.user.upsert({
        where: { email: dto.userEmail },
        update: {
          fullName: dto.userFullName,
          phone: dto.userPhone,
        },
        create: {
          email: dto.userEmail,
          fullName: dto.userFullName,
          phone: dto.userPhone,
          role: 'CUSTOMER',
        },
      });

      // b. Crear vehículo registrado
      const vehicle = await tx.vehicle.create({
        data: {
          userId: user.id,
          vehicleType: normalizedVehicleType,
          brand: dto.vehicleBrand,
          model: dto.vehicleModel,
        },
      });

      // c. Doble chequeo de concurrencia y solapamiento dentro de la transacción (San Rafael UTC-3)
      const parts = dto.appointmentDate.split('-').map(Number);
      const startOfDay = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0));
      const endOfDay = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1, 3, 0, 0));

      const activeAppointments = await tx.appointment.findMany({
        where: {
          appointmentDate: { gte: startOfDay, lte: endOfDay },
          status: { in: ['CONFIRMED', 'PENDING_PAYMENT', 'IN_PROGRESS'] },
        },
        select: { id: true, startTime: true, endTime: true },
      });

      const candidateStr = `${dto.startTime} a ${dto.endTime}`;
      const hasConflict = activeAppointments.some((app) => {
        const appStr = app.endTime ? `${app.startTime} a ${app.endTime}` : app.startTime;
        return areTimeSlotsOverlapping(candidateStr, appStr);
      });

      if (hasConflict) {
        throw new Error('El turno acaba de ser tomado por otro cliente. Por favor seleccioná otro horario.');
      }

      let isCoveredBySubscription = false;
      let subscriptionId: string | null = null;
      let finalPrice = calculateBookingPrice(normalizedVehicleType, dto.paymentMethod);
      let serviceDescription = `Lavado Completo (${VEHICLE_TYPE_LABELS[normalizedVehicleType] || normalizedVehicleType})`;

      // d. Manejo de Suscripciones
      if (dto.serviceMode === 'SUBSCRIPTION') {
        const activeSub = await tx.userSubscription.findFirst({
          where: {
            userId: user.id,
            status: 'ACTIVE',
            remainingWashes: { gt: 0 },
          },
          include: { plan: true },
        });

        if (activeSub) {
          await tx.userSubscription.update({
            where: { id: activeSub.id },
            data: { remainingWashes: { decrement: 1 } },
          });

          isCoveredBySubscription = true;
          subscriptionId = activeSub.id;
          finalPrice = 0;
          serviceDescription = `Cupo de Suscripción (${activeSub.plan.name})`;
        } else if (dto.subscriptionPlanCode) {
          const plan = await tx.subscriptionPlan.findUnique({
            where: {
              code_vehicleType: {
                code: dto.subscriptionPlanCode,
                vehicleType: normalizedVehicleType,
              },
            },
          });

          if (plan) {
            finalPrice =
              PLANS_PRICES[dto.subscriptionPlanCode]?.[normalizedVehicleType] ??
              plan.monthlyPrice;
            const periodStart = new Date();
            const periodEnd = new Date();
            periodEnd.setMonth(periodEnd.getMonth() + 1);

            const newSub = await tx.userSubscription.create({
              data: {
                userId: user.id,
                planId: plan.id,
                vehicleId: vehicle.id,
                status: dto.paymentMethod === 'CASH' ? 'ACTIVE' : 'PENDING',
                remainingWashes: plan.washesPerMonth - 1,
                currentPeriodStart: periodStart,
                currentPeriodEnd: periodEnd,
              },
            });

            isCoveredBySubscription = true;
            subscriptionId = newSub.id;
            serviceDescription = `Nueva Suscripción Mensual (${plan.name})`;
          }
        }
      }

      // e. Crear Registro de Turno normalizado en UTC - Auto-confirmación inmediata
      const appointmentTargetDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));

      const appointmentStatus = 'CONFIRMED';

      const appointment = await tx.appointment.create({
        data: {
          userId: user.id,
          vehicleId: vehicle.id,
          subscriptionId: subscriptionId,
          appointmentDate: appointmentTargetDate,
          startTime: dto.startTime,
          endTime: dto.endTime,
          status: appointmentStatus,
          basePrice: finalPrice,
          coveredBySubscription: isCoveredBySubscription,
          homePickupDelivery: dto.homeDeliveryRequested || false,
          deliveryAddress: dto.deliveryAddress || null,
          notes: dto.notes || null,
        },
      });

      // f. Bitácora de Uso si corresponde
      if (isCoveredBySubscription && subscriptionId) {
        await tx.subscriptionUsage.create({
          data: {
            subscriptionId,
            appointmentId: appointment.id,
          },
        });
      }

      // g. Registrar Pago
      const payment = await tx.payment.create({
        data: {
          appointmentId: appointment.id,
          userSubscriptionId: subscriptionId,
          userId: user.id,
          paymentMethod: dto.paymentMethod,
          status: isCoveredBySubscription && finalPrice === 0
            ? 'APPROVED'
            : dto.paymentMethod === 'CASH'
            ? 'PENDING'
            : 'PENDING',
          amount: finalPrice,
          currency: 'ARS',
        },
      });

      // h. Preferencia Mercado Pago
      let mpCheckoutUrl: string | null = null;
      if (dto.paymentMethod === 'MERCADO_PAGO' && finalPrice > 0) {
        const mpPreference = await MercadoPagoService.createAppointmentPreference({
          appointmentId: appointment.id,
          userEmail: user.email,
          title: `Lavadero San Rafael - ${serviceDescription} (${dto.vehicleModel})`,
          amount: finalPrice,
          backUrlBase: appBaseUrl,
        });

        await tx.payment.update({
          where: { id: payment.id },
          data: { mpPreferenceId: mpPreference.id },
        });

        mpCheckoutUrl = mpPreference.initPoint;
      }

      // i. Generar URL de WhatsApp sanitizada
      const whatsAppUrl = generateWhatsAppBookingUrl({
        appointmentDate: dto.appointmentDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        vehicleType: normalizedVehicleType,
        vehicleModel: dto.vehicleModel,
        serviceDescription,
        paymentMethod: dto.paymentMethod,
        amount: finalPrice,
        userName: dto.userFullName,
        userPhone: dto.userPhone,
        userEmail: dto.userEmail,
        notes: dto.notes,
        homeDelivery: dto.homeDeliveryRequested,
        deliveryAddress: dto.deliveryAddress,
      });

      return {
        appointment,
        payment,
        user,
        vehicle,
        mpCheckoutUrl,
        whatsAppUrl,
      };
    });
  }
}

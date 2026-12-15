'use client';

import React, { useState, useMemo, useEffect, Suspense, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient, getSupabaseConfig } from '@/utils/supabase/client';
import type { User, Session, AuthChangeEvent } from '@supabase/supabase-js';
import { fireSuccessConfetti } from '@/lib/confetti';
import { PlansAccordion } from '@/components/PlansAccordion';
import { isSuperAdmin } from '@/lib/auth/admin';
import {
  VehicleSelector,
  VehicleType,
  VEHICLE_CONFIG,
} from '@/components/VehicleSelector';
import {
  ALLOWED_BOOKING_DATES_MESSAGE,
  BRAND_CONFIG,
  calculateBookingPrice,
  formatDateToAR,
  getAllowedSlotsForVehicle,
  getArgentinaDateString,
  normalizeVehicleType,
} from '@/lib/config';
import { BookingFormValidationSchema } from '@/lib/validations/booking.schema';
import type {
  ServiceMode,
  PlanCode,
} from '@/components/ServiceModeSelector';
import { CalendarSlotPicker, isSlotPast, shouldDisableDate } from '@/components/CalendarSlotPicker';
import type { PaymentMethod } from '@/components/PaymentMethodSelector';
import {
  Sparkles,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  MessageCircle,
  X,
  ExternalLink,
  Calendar,
  Car,
  Check,
  User as UserIcon,
  LogOut,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { GoogleIcon } from '@/components/GoogleIcon';
import { SiteHeader } from '@/components/landing/SiteHeader';
import { BookingAccess } from '@/components/landing/BookingAccess';
import { Reveal, SectionHeading } from '@/components/landing/Reveal';


// Componente para escuchar el retorno de Mercado Pago (?status=approved&id=...)
function MercadoPagoReturnHandler({
  onStatusHandled,
}: {
  onStatusHandled: (data: { status: string; id: string | null }) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const status = searchParams.get('status');
    const id = searchParams.get('id');
    if (status) {
      onStatusHandled({ status, id });
    }
  }, [searchParams, onStatusHandled]);

  return null;
}

/**
 * Las secciones estáticas de la portada llegan ya renderizadas desde el servidor (page.tsx),
 * así no suman JavaScript ni trabajo de hidratación en el celular.
 */
export interface LandingSlots {
  hero: React.ReactNode;
  services: React.ReactNode;
  afterPlans: React.ReactNode;
  footer: React.ReactNode;
  whatsAppFab: React.ReactNode;
}

export default function HomeClient({
  initialUser,
  landing,
}: {
  initialUser?: User | null;
  landing: LandingSlots;
}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(initialUser ?? null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setUser(initialUser ?? null);
  }, [initialUser]);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      router.refresh();
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    } finally {
      setIsSigningOut(false);
    }
  };

  // Estado del Vehículo: Categoría
  const [vehicleType, setVehicleType] = useState<VehicleType>('CAR');

  // Estado del Servicio (Turnos individuales)
  const serviceMode: ServiceMode = 'INDIVIDUAL';
  const selectedPlan: PlanCode = 'ORO';
  const homeDelivery = false;
  const deliveryAddress = '';

  // Estado de Fecha y Turno Horario (en zona horaria America/Argentina/Mendoza, UTC-3)
  const todayStr = useMemo(() => getArgentinaDateString(), []);

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<{
    startTime: string;
    endTime: string;
  } | null>(null);

  // Estado del Acordeón Compacto Mobile ('vehicle' | 'datetime' | 'contact')
  const [openSection, setOpenSection] = useState<'vehicle' | 'datetime' | 'contact'>('vehicle');

  // Referencia para scroll automático suave hacia el contenedor del PASO 3 - CONTACTO
  const step3Ref = useRef<HTMLDivElement>(null);

  // Auto-avance: al seleccionar un horario, se guarda en el estado y se avanza automáticamente
  const handleSlotSelect = useCallback(
    (slot: { startTime: string; endTime: string } | null) => {
      setSelectedSlot(slot);
      if (slot) {
        // Abrir automáticamente el Paso 3 (Contacto) en el acordeón
        setOpenSection('contact');
        // Scroll suave hacia el contenedor del Paso 3 de contacto
        setTimeout(() => {
          step3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    },
    []
  );

  // Efecto adicional reactivo al slot y sección para garantizar el scroll suave al contenedor
  useEffect(() => {
    if (selectedSlot && openSection === 'contact' && step3Ref.current) {
      const timer = setTimeout(() => {
        step3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [selectedSlot, openSection]);

  // Si cambia el tipo de vehículo y el turno elegido no corresponde a la categoría, limpiarlo
  useEffect(() => {
    if (!selectedSlot) return;
    const allowedSlots = getAllowedSlotsForVehicle(vehicleType);
    const isSlotValidForCategory = allowedSlots.some(
      (s) => s.startTime === selectedSlot.startTime && s.endTime === selectedSlot.endTime
    );

    if (!isSlotValidForCategory) {
      setSelectedSlot(null);
    }
  }, [vehicleType, selectedSlot]);

  // Campos de contacto (precompletados si hay sesión activa)
  const [fullName, setFullName] = useState(
    initialUser?.user_metadata?.full_name ||
    initialUser?.user_metadata?.name ||
    ''
  );
  const [userEmail, setUserEmail] = useState(initialUser?.email || '');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);

  // Sincronizar datos si el usuario inicia sesión en tiempo real
  useEffect(() => {
    if (user?.email && !userEmail) {
      setUserEmail(user.email);
    }
    const googleName = user?.user_metadata?.full_name || user?.user_metadata?.name;
    if (googleName && !fullName) {
      setFullName(googleName);
    }
  }, [user]);

  // Guardar y restaurar borrador de reserva para que el flujo sea 100% fluido con Google OAuth
  const saveBookingDraft = () => {
    if (typeof window === 'undefined') return;
    try {
      const draft = {
        vehicleType,
        serviceMode,
        selectedPlan,
        homeDelivery,
        deliveryAddress,
        selectedDate,
        selectedSlot,
        phone,
        notes,
      };
      localStorage.setItem('lavadero_draft_booking', JSON.stringify(draft));
    } catch (_) {}
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem('lavadero_draft_booking');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.vehicleType) setVehicleType(normalizeVehicleType(parsed.vehicleType));
        if (parsed.selectedDate && !shouldDisableDate(parsed.selectedDate)) {
          setSelectedDate(parsed.selectedDate);
          if (parsed.selectedSlot) setSelectedSlot(parsed.selectedSlot);
        }
        if (parsed.phone && !phone) setPhone(parsed.phone);
        if (parsed.notes) setNotes(parsed.notes);
        localStorage.removeItem('lavadero_draft_booking');
      }
    } catch (_) {}
  }, []);

  const handleGoogleSignIn = async (redirectTarget = '/') => {
    try {
      setIsSigningInGoogle(true);
      saveBookingDraft();

      const { isConfigured } = getSupabaseConfig();
      if (!isConfigured) {
        showToast(
          'Configuración Pendiente',
          'Las credenciales de Supabase no están configuradas en las variables de entorno de Vercel.',
          'error'
        );
        setIsSigningInGoogle(false);
        return;
      }

      const supabase = createClient();
      const origin =
        typeof window !== 'undefined' && window.location.origin
          ? window.location.origin
          : BRAND_CONFIG.siteUrl;

      const callbackUrl =
        redirectTarget && redirectTarget !== '/'
          ? `${origin}/auth/callback?next=${encodeURIComponent(redirectTarget)}`
          : `${origin}/auth/callback`;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        console.error('[Google OAuth Error]:', error);
        let errorMsg = error.message || 'No se pudo conectar con Google.';
        if (
          errorMsg.toLowerCase().includes('provider is not enabled') ||
          errorMsg.toLowerCase().includes('unsupported provider')
        ) {
          errorMsg =
            'El proveedor de Google no está activado en Supabase. En tu panel de Supabase ve a Authentication > Providers > Google, activa el interruptor "Enable Sign in with Google" y presiona "Save".';
        }
        showToast('Error de Autenticación', errorMsg, 'error');
        setIsSigningInGoogle(false);
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      console.error('[Google OAuth Exception]:', err);
      let errorMsg = err?.message || 'Error al iniciar sesión con Google.';
      if (
        errorMsg.toLowerCase().includes('provider is not enabled') ||
        errorMsg.toLowerCase().includes('unsupported provider')
      ) {
        errorMsg =
          'El proveedor de Google no está activado en Supabase. En tu panel de Supabase ve a Authentication > Providers > Google, activa el interruptor "Enable Sign in with Google" y presiona "Save".';
      }
      showToast('Error', errorMsg, 'error');
      setIsSigningInGoogle(false);
    }
  };



  // Estado del Pago
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MERCADO_PAGO');

  // Estado de Envío y Redirección a Mercado Pago
  const [submitting, setSubmitting] = useState(false);
  const [redirectingToMP, setRedirectingToMP] = useState<{
    url: string;
    title: string;
    amount: number;
  } | null>(null);

  const [confirmedBookingData, setConfirmedBookingData] = useState<{
    whatsAppUrl: string;
    summaryText: string;
  } | null>(null);

  const [mpReturnResult, setMpReturnResult] = useState<{
    status: 'approved' | 'failure' | 'pending';
    id: string | null;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<{
    title: string;
    msg: string;
    type?: 'success' | 'warning' | 'error' | 'info';
  } | null>(null);

  const showToast = (title: string, msg: string, type: 'success' | 'warning' | 'error' | 'info' = 'info') => {
    setToastMessage({ title, msg, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Detección y limpieza de tokens hash o errores de autenticación provenientes de OAuth
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.location.hash && window.location.hash.includes('access_token')) {
      const supabase = createClient();
      supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
        const session = data?.session;
        if (session?.user) {
          setUser(session.user);
          showToast(
            '¡Sesión iniciada!',
            `Bienvenido/a ${session.user.user_metadata?.full_name || session.user.email}`,
            'success'
          );
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      });
    }

    const sp = new URLSearchParams(window.location.search);
    const err = sp.get('error');
    const errDesc = sp.get('error_description');
    if (err) {
      const msg =
        err === 'access_denied'
          ? 'Se canceló el inicio de sesión con Google.'
          : errDesc || 'Hubo un inconveniente al validar la sesión con Google.';
      showToast('Aviso de Autenticación', msg, 'info');
      sp.delete('error');
      sp.delete('error_description');
      const newQuery = sp.toString() ? `?${sp.toString()}` : '';
      window.history.replaceState(null, '', window.location.pathname + newQuery);
    }
  }, []);

  const handleMpStatus = React.useCallback(
    (data: { status: string; id: string | null }) => {
      if (data.status === 'approved') {
        setMpReturnResult({ status: 'approved', id: data.id });
        fireSuccessConfetti();
      } else if (data.status === 'failure') {
        setMpReturnResult({ status: 'failure', id: data.id });
      } else if (data.status === 'pending') {
        setMpReturnResult({ status: 'pending', id: data.id });
      }
    },
    []
  );

  // Resumen del vehículo seleccionado (únicamente categoría)
  const normalizedVehicle = normalizeVehicleType(vehicleType);
  const vehicleSummaryDisplay = VEHICLE_CONFIG[normalizedVehicle]?.label || 'Auto';

  // Tarifa base según categoría de vehículo
  const baseVehiclePrice =
    VEHICLE_CONFIG[normalizedVehicle]?.price ?? VEHICLE_CONFIG.CAR.price;

  // Cálculo de Precio ("TOTAL RESERVA") según el método de pago seleccionado
  const currentTotal = useMemo(() => {
    return calculateBookingPrice(normalizedVehicle, paymentMethod);
  }, [normalizedVehicle, paymentMethod]);

  // Manejador de Reserva y Redirección
  const handleSubmitBooking = async () => {
    if (!selectedDate || !selectedSlot) {
      setOpenSection('datetime');
      showToast('Horario requerido', 'Por favor seleccioná un horario disponible en el calendario.', 'warning');
      return;
    }

    if (shouldDisableDate(selectedDate)) {
      setOpenSection('datetime');
      showToast('Fecha no disponible', ALLOWED_BOOKING_DATES_MESSAGE, 'warning');
      return;
    }

    if (isSlotPast(selectedSlot.startTime, selectedDate)) {
      setOpenSection('datetime');
      showToast('Horario no disponible', 'El horario seleccionado ya ha transcurrido. Por favor seleccioná un turno vigente.', 'warning');
      return;
    }

    if (!fullName.trim()) {
      setOpenSection('contact');
      showToast('Nombre requerido', 'Por favor ingresá tu nombre y apellido.', 'warning');
      return;
    }

    const rawPhoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim() || rawPhoneDigits.length < 6) {
      setOpenSection('contact');
      showToast('WhatsApp requerido', 'Por favor ingresá un número de WhatsApp celular válido.', 'warning');
      return;
    }

    const validationResult = BookingFormValidationSchema.safeParse({
      vehicleType,
      selectedDate,
      selectedSlot,
      fullName,
      phone,
      email: user?.email || userEmail || 'cliente@lavadero.com',
      notes,
      paymentMethod,
    });

    if (!validationResult.success) {
      const firstIssue = validationResult.error.issues[0];
      const firstPath = firstIssue?.path?.[0];
      if (firstPath === 'selectedDate' || firstPath === 'selectedSlot') {
        setOpenSection('datetime');
      } else {
        setOpenSection('contact');
      }
      showToast('Datos inválidos', firstIssue?.message || 'Por favor revisá los datos ingresados.', 'warning');
      return;
    }

    const {
      fullName: sanitizedFullName,
      userEmail: effectiveEmail,
      formattedPhone: fullUserPhone,
      notes: sanitizedNotes,
    } = validationResult.data;

    setSubmitting(true);

    try {
      // 0. Obtener y verificar el ID de la sesión del usuario (Supabase Auth)
      const supabase = createClient();
      const {
        data: { user: sessionUser },
      } = await supabase.auth.getUser();
      const activeUser = sessionUser || user;

      if (!activeUser?.id) {
        showToast(
          'Iniciando con Google',
          'Conectando con tu cuenta de Google para guardar y confirmar tu turno en 1 clic...',
          'info'
        );
        saveBookingDraft();
        await handleGoogleSignIn('/');
        setSubmitting(false);
        return;
      }

      const staticLavaderoPhone = BRAND_CONFIG.whatsappNumber;
      const serviceDescription =
        serviceMode === 'INDIVIDUAL'
          ? 'Lavado Completo Individual'
          : `Suscripción Mensual ${selectedPlan}`;
      const serviceDescriptionWithPayment =
        paymentMethod === 'CASH'
          ? `${serviceDescription} (Pago: Efectivo o transferencia)`
          : serviceDescription;

      // Formateo de notas e indicaciones sanitizadas con fecha y franja horaria
      const indicacionesTexto = sanitizedNotes
        ? `${sanitizedNotes} (Turno: ${selectedDate} ${selectedSlot.startTime} a ${selectedSlot.endTime} hs)`
        : `Turno: ${selectedDate} ${selectedSlot.startTime} a ${selectedSlot.endTime} hs`;

      // =========================================================================
      // PASO 1: GUARDAR EL TURNO EN LA BASE DE DATOS (CON RLS / SUPABASE / POSTGRESQL)
      // =========================================================================
      let dbError: string | null = null;
      let turnoCreado: any = null;
      let serverEmailSent = false;

      try {
        const turnoRes = await fetch('/api/turnos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: activeUser.id,
            vehicle_details: vehicleSummaryDisplay,
            service_type: serviceDescriptionWithPayment,
            date: selectedDate,
            time: `${selectedSlot.startTime} a ${selectedSlot.endTime} hs`,
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
            status: 'confirmado',
            client_name: sanitizedFullName,
            client_email: effectiveEmail,
            client_phone: fullUserPhone,
            price: currentTotal,
            notes: indicacionesTexto,
            nombre_cliente: sanitizedFullName,
            vehiculo: vehicleSummaryDisplay,
            categoria: vehicleType,
            precio: currentTotal,
            indicaciones: indicacionesTexto,
            paymentMethod,
          }),
        });

        const turnoResult = await turnoRes.json().catch(() => ({}));

        if (!turnoRes.ok) {
          if (turnoRes.status === 409) {
            setSelectedSlot(null);
            setOpenSection('datetime');
            showToast(
              'Turno Agotado',
              turnoResult.error || 'Este horario acaba de ser reservado por otro cliente. Por favor seleccioná otro turno disponible.',
              'warning'
            );
            setSubmitting(false);
            return;
          }
          dbError = turnoResult.error || 'Error al registrar el turno en la base de datos.';
        } else {
          turnoCreado = turnoResult.turno;
          serverEmailSent = Boolean(turnoResult.emailSent);
          if (!serverEmailSent && turnoResult.emailErrorMessage) {
            console.error(
              '[HomeClient][Email Warning desde /api/turnos]:',
              turnoResult.emailErrorCategory,
              turnoResult.emailErrorMessage
            );
          }
        }
      } catch (err: any) {
        dbError = err.message || 'Error de conexión con el servidor.';
      }

      // FRENO DE SEGURIDAD ESTRICTO: Si la base de datos falla, se detiene el proceso y se avisa al usuario
      if (dbError) {
        console.error('[Error Base de Datos]:', dbError);
        showToast(
          'Error en Base de Datos',
          `No se pudo registrar la reserva en la base de datos (${dbError}). El proceso fue cancelado.`,
          'error'
        );
        setSubmitting(false);
        return;
      }

      // Guardar información del turno sanitizada en localStorage para que /reserva-exitosa dispare el email y WhatsApp
      const pendingBookingData = {
        clientName: sanitizedFullName,
        clientEmail: effectiveEmail,
        clientPhone: fullUserPhone,
        vehicleSummary: vehicleSummaryDisplay,
        vehicleType,
        vehicleBrand: vehicleSummaryDisplay,
        vehicleModel: vehicleSummaryDisplay,
        appointmentDate: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        serviceDescription,
        amount: currentTotal,
        notes: sanitizedNotes,
        turnoId: turnoCreado?.id,
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'lavadero_pending_booking',
          JSON.stringify(pendingBookingData)
        );
      }

      // =========================================================================
      // FLUJO A: SI ELIGE PAGO EN EFECTIVO EN EL LOCAL
      // =========================================================================
      if (paymentMethod === 'CASH') {
        // 1. Si /api/turnos no pudo enviar el correo en el primer intento, reintentar vía /api/send-email
        if (!serverEmailSent) {
          try {
            const emailRes = await fetch('/api/send-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userEmail: effectiveEmail,
                userFullName: sanitizedFullName,
                userPhone: fullUserPhone,
                vehicleType,
                vehicleBrand: vehicleSummaryDisplay,
                vehicleModel: vehicleSummaryDisplay,
                appointmentDate: selectedDate,
                startTime: selectedSlot.startTime,
                endTime: selectedSlot.endTime,
                serviceDescription: `${serviceDescription} (Pago: Efectivo o transferencia)`,
                paymentMethod: 'CASH',
                amount: currentTotal,
                notes: sanitizedNotes
                  ? `${sanitizedNotes} (Pago: Efectivo o transferencia)`
                  : 'Pago: Efectivo o transferencia',
              }),
            });

            if (!emailRes.ok) {
              const errBody = await emailRes.json().catch(() => ({}));
              console.error('[HomeClient][Error en /api/send-email - Cash]:', errBody);
            }
          } catch (emailErr) {
            console.error('[HomeClient][Excepción de red en /api/send-email - Cash]:', emailErr);
          }
        }

        // 2. Armar mensaje de WhatsApp con datos sanitizados y redirigir directamente usando api.whatsapp.com/send
        const lines = [
          `¡Hola Lavadero San Rafael! ${String.fromCodePoint(0x1f44b)}`,
          'Quiero confirmar mi reserva de turno con *Pago en Efectivo o transferencia*:',
          '',
          `${String.fromCodePoint(0x1f4c5)} *Fecha:* ${selectedDate ? (formatDateToAR(selectedDate) || selectedDate.split('-').reverse().join('-')) : ''}`,
          `${String.fromCodePoint(0x23f0)} *Horario:* ${selectedSlot.startTime} a ${selectedSlot.endTime} hs`,
          `${String.fromCodePoint(0x1f697)} *Vehículo:* ${vehicleSummaryDisplay}`,
          `${String.fromCodePoint(0x1f9fc)} *Servicio:* ${serviceDescription}`,
          `${String.fromCodePoint(0x1f4b0)} *Total a Abonar:* $${currentTotal.toLocaleString('es-AR')} ARS (Efectivo o transferencia - 5% OFF)`,
          `${String.fromCodePoint(0x1f464)} *Cliente:* ${sanitizedFullName}`,
          `${String.fromCodePoint(0x1f4f1)} *Teléfono:* ${fullUserPhone}`,
          `${String.fromCodePoint(0x1f4e7)} *Email:* ${effectiveEmail}`,
        ];

        if (sanitizedNotes) {
          lines.push(`${String.fromCodePoint(0x1f4dd)} *Indicaciones:* ${sanitizedNotes}`);
        }

        lines.push('', '¡Muchas gracias! Aguardo confirmación del turno.');
        const mensaje = lines.join('\n').normalize('NFC');
        const whatsAppUrl = `https://api.whatsapp.com/send/?phone=${staticLavaderoPhone}&text=${encodeURIComponent(mensaje)}&type=phone_number&app_absent=0`;

        setConfirmedBookingData({
          whatsAppUrl,
          summaryText: `${formatDateToAR(selectedDate)} de ${selectedSlot.startTime} a ${selectedSlot.endTime} hs • ${vehicleSummaryDisplay}`,
        });

        showToast(
          '¡Reserva confirmada!',
          'Turno registrado con éxito. Redirigiendo a WhatsApp para coordinar tu recepción...',
          'success'
        );
        fireSuccessConfetti();

        if (typeof window !== 'undefined') {
          setTimeout(() => {
            window.location.href = whatsAppUrl;
          }, 600);
        }
        return;
      }

      // =========================================================================
      // FLUJO B: SI ELIGE MERCADO PAGO -> LLAMAR A LA API DE CHECKOUT PRO
      // =========================================================================
      const checkoutRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoria: vehicleType,
          precio: currentTotal,
          turnoId: turnoCreado?.id,
          vehiculo: vehicleSummaryDisplay,
          nombre_cliente: sanitizedFullName,
          userEmail: effectiveEmail,
        }),
      });

      const checkoutData = await checkoutRes.json().catch(() => ({}));

      if (!checkoutRes.ok || !checkoutData?.init_point) {
        throw new Error(
          checkoutData.error || 'No se pudo generar el enlace de pago con Mercado Pago.'
        );
      }

      // =========================================================================
      // PASO 3: REDIRIGIR AL USUARIO A LA URL DE PAGO (CHECKOUT PRO)
      // =========================================================================
      showToast(
        'Redirigiendo a Mercado Pago',
        'Turno registrado. Te estamos redirigiendo para completar el pago de forma segura...',
        'info'
      );

      if (typeof window !== 'undefined') {
        window.location.href = checkoutData.init_point;
      }
    } catch (err: any) {
      showToast('No se pudo procesar la reserva', err.message || 'Error de conexión', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="theme-light min-h-screen relative bg-background text-ink overflow-x-clip">
      {/* Ambient Radial Mesh Background */}
      {user && <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 app-backdrop" />}

      {/* Escuchador de Retorno de Mercado Pago */}
      <Suspense fallback={null}>
        <MercadoPagoReturnHandler onStatusHandled={handleMpStatus} />
      </Suspense>

      {/* Toast Notification Flotante */}
      {toastMessage && (
        <div className="fixed top-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-50 p-4 rounded-ui-lg bg-surface/95 border border-line-strong shadow-soft flex items-center gap-3.5 animate-in fade-in slide-in-from-top-4">
          <div
            className={`w-9 h-9 rounded-ui flex items-center justify-center shrink-0 ${
              toastMessage.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-400'
                : toastMessage.type === 'error'
                ? 'bg-rose-500/20 text-rose-400'
                : toastMessage.type === 'warning'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-brand-500/20 text-brand-400'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : toastMessage.type === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : toastMessage.type === 'warning' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-ink">
              {toastMessage.title}
            </p>
            <p className="text-xs text-ink-muted mt-0.5 leading-snug">
              {toastMessage.msg}
            </p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-ink-subtle hover:text-ink p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ENCABEZADO */}
      <SiteHeader
        isLoggedIn={Boolean(user)}
        isAdmin={Boolean(user && isSuperAdmin(user.email))}
        isSigningInGoogle={isSigningInGoogle}
        onSignIn={() => handleGoogleSignIn('/')}
      />

      {/* MODAL 1: REDIRECCIÓN AUTOMÁTICA A MERCADO PAGO */}
      {redirectingToMP && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-surface/95 border border-[#009EE3]/40 rounded-ui-lg p-6 sm:p-8 text-center space-y-5 shadow-soft shadow-[#009EE3]/20">
            <div className="relative mx-auto w-20 h-20 rounded-ui-lg bg-gradient-to-tr from-[#009EE3] to-[#00c8ff] flex items-center justify-center shadow-soft shadow-[#009EE3]/40 text-ink">
              <CreditCard className="w-10 h-10 animate-pulse" />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#009EE3]/20 text-[#00c8ff] border border-[#009EE3]/30">
                Mercado Pago Oficial
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-ink pt-1">
                Conectando con Mercado Pago...
              </h3>
              <p className="text-xs text-ink-muted">
                Tu turno fue pre-reservado. Te estamos redirigiendo para completar el pago de forma oficial y segura.
              </p>
            </div>

            <div className="p-4 rounded-ui-lg bg-surface-sunken/80 border border-line text-left space-y-1.5 text-xs">
              <div className="flex justify-between text-ink-muted">
                <span className="text-ink-subtle">Concepto:</span>
                <span className="font-bold text-ink text-right">{redirectingToMP.title}</span>
              </div>
              <div className="flex justify-between text-ink-muted pt-1.5 border-t border-line">
                <span className="text-ink-subtle">Total a abonar:</span>
                <span className="font-bold text-brand-400 text-sm">
                  ${redirectingToMP.amount.toLocaleString('es-AR')} ARS
                </span>
              </div>
            </div>

            <div className="w-full bg-surface-sunken rounded-full h-2 overflow-hidden border border-line">
              <div className="bg-gradient-to-r from-[#009EE3] to-[#00c8ff] h-full rounded-full animate-pulse w-full" />
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={redirectingToMP.url}
                className="w-full py-3.5 px-5 rounded-ui-lg bg-[#009EE3] hover:bg-[#0082c9] text-ink font-bold text-sm flex items-center justify-center gap-2 shadow-soft shadow-[#009EE3]/30 transition-all active:scale-95 cursor-pointer"
              >
                <span>Hacé clic acá si no redirige automáticamente</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => setRedirectingToMP(null)}
                className="text-xs text-ink-subtle hover:text-ink pt-1 block mx-auto cursor-pointer"
              >
                Cancelar y volver al formulario
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRMACIÓN PAGO EN EFECTIVO (WHATSAPP) */}
      {confirmedBookingData && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-surface/95 border border-emerald-500/40 rounded-ui-lg p-6 sm:p-8 text-center space-y-5 shadow-soft shadow-emerald-500/20">
            <div className="w-16 h-16 rounded-ui-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-soft shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Turno Confirmado
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-ink pt-1">
                ¡Reserva Lista con Éxito!
              </h3>
              <p className="text-xs text-ink-muted">
                {confirmedBookingData.summaryText}
              </p>
            </div>

            <p className="text-xs text-ink-subtle leading-relaxed">
              Enviamos el comprobante a tu correo electrónico. Si WhatsApp no se abrió de forma automática, hacé clic en el botón de abajo para enviar el mensaje con los detalles a nuestro número oficial (+54 9 260 465-4255):
            </p>

            <div className="space-y-2.5 pt-2">
              <a
                href={confirmedBookingData.whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-5 rounded-ui-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-ink font-bold text-sm flex items-center justify-center gap-2.5 shadow-soft shadow-emerald-600/25 transition-all active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Abrir WhatsApp con Resumen</span>
              </a>

              <button
                type="button"
                onClick={() => setConfirmedBookingData(null)}
                className="text-xs text-ink-subtle hover:text-ink pt-1 block mx-auto cursor-pointer"
              >
                Cerrar ventana
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: RETORNO DE MERCADO PAGO (?status=approved, etc.) */}
      {mpReturnResult && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-surface/95 border border-line-strong rounded-ui-lg p-6 sm:p-8 text-center space-y-5 shadow-soft">
            {mpReturnResult.status === 'approved' ? (
              <>
                <div className="w-16 h-16 rounded-ui-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-soft shadow-emerald-500/20">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Pago Aprobado
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-ink">
                    ¡Pago Confirmado por Mercado Pago!
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Tu pago fue acreditado correctamente. El turno asignado para tu vehículo está asegurado. ¡Te esperamos en el lavadero!
                  </p>
                </div>
              </>
            ) : mpReturnResult.status === 'pending' ? (
              <>
                <div className="w-16 h-16 rounded-ui-lg bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                  <Clock className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Pago Pendiente
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-ink">
                    Pago en Proceso
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Tu pago está pendiente de acreditación en Mercado Pago. Apenas se complete recibirás la confirmación de tu turno.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-ui-lg bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    No se completó el pago
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-ink">
                    Pago No Procesado
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    El pago no pudo ser completado en Mercado Pago. Podés reintentar abonar online o elegir la opción de pago en efectivo o transferencia.
                  </p>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setMpReturnResult(null)}
              className="w-full py-3.5 px-5 rounded-ui-lg bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-sm transition-all cursor-pointer shadow-soft shadow-brand-500/20"
            >
              Aceptar y Continuar
            </button>
          </div>
        </div>
      )}

      {/* BARRA DE SESIÓN DE USUARIO */}
      {user && (
        <nav className="relative z-20 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex items-center justify-end sm:justify-between gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-brand-400" />
            <span className="text-sm sm:text-base font-bold tracking-tight text-ink">
              Lavadero <span className="text-brand-400">San Rafael</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center gap-1.5 px-3.5 rounded-ui bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/30 text-brand-300 font-semibold text-sm transition-colors duration-200 active:scale-95 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-brand-400" />
              <span className="whitespace-nowrap">Mis Turnos</span>
            </Link>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-ui bg-ink/[0.07] border border-line-strong text-xs text-ink">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="max-w-[120px] sm:max-w-[200px] truncate font-medium text-ink-muted">
                {user.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="inline-flex min-h-10 items-center gap-1.5 px-3.5 rounded-ui bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/50 text-rose-200 hover:text-rose-100 font-semibold text-sm transition-colors duration-200 active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="whitespace-nowrap">{isSigningOut ? 'Saliendo...' : 'Cerrar Sesión'}</span>
            </button>
          </div>
        </nav>
      )}

      {!user ? (
        /* PORTADA PÚBLICA: hero, reserva, servicios, planes, por qué elegirnos, galería, opiniones y ubicación */
        <>
          {landing.hero}
          <BookingAccess
            isSigningInGoogle={isSigningInGoogle}
            onSignIn={() => handleGoogleSignIn('/')}
          />
          {landing.services}
          <section id="planes" aria-labelledby="planes-title" className="section defer-render pt-0">
            <div className="container-site space-y-10 sm:space-y-12">
              <SectionHeading
                id="planes-title"
                eyebrow="Planes mensuales"
                title="Más lavados, mejor precio"
              />
              <Reveal className="mx-auto max-w-5xl">
                <PlansAccordion initialVehicleType={vehicleType} defaultOpen />
              </Reveal>
            </div>
          </section>
          {landing.afterPlans}
        </>
      ) : (
        /* CONTENEDOR DE RESERVA (usuario con sesión) */
        <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8">
          {/* FORMULARIO COMPACTO MOBILE PWA CON ACORDEÓN Y SELECTOR HORIZONTAL */}
          <div className="space-y-4">
            {/* Header Compacto App + pasos sobre franja de marca */}
            <div className="theme-dark brand-band rounded-ui-lg px-4 pt-6 pb-4 sm:px-6 sm:pt-8 shadow-soft space-y-5">
            <div className="text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-white/85 flex items-center justify-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                PWA Móvil • Lavadero San Rafael
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                Reserva de Turno
              </h2>
            </div>

            {/* INDICADOR DE PROGRESO DE 3 PASOS INTERACTIVO */}
            <div className="rounded-ui bg-black/20 px-2 py-3 ring-1 ring-white/10">
              <div className="flex items-center justify-between relative px-2">
                {/* Línea base conectora */}
                <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-ink/[0.06] rounded-full z-0" />

                {/* Línea conectora animada de progreso */}
                <div
                  className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-brand-400 via-brand-400 to-emerald-400 rounded-full z-0 transition-all duration-500 ease-out"
                  style={{
                    width:
                      selectedSlot && fullName.trim() && phone.trim()
                        ? 'calc(100% - 48px)'
                        : selectedSlot
                        ? 'calc(50% - 24px)'
                        : '0%',
                  }}
                />

                {/* Paso 1: Vehículo */}
                <button
                  type="button"
                  onClick={() => setOpenSection('vehicle')}
                  className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group rounded-ui-sm"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      openSection === 'vehicle'
                        ? 'bg-brand-500 text-slate-950 ring-4 ring-brand-400/30 shadow-md shadow-brand-500/30'
                        : 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/40 shadow-md shadow-emerald-500/30'
                    }`}
                  >
                    {openSection === 'vehicle' ? (
                      '1'
                    ) : (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      openSection === 'vehicle' ? 'text-brand-300' : 'text-ink-subtle'
                    }`}
                  >
                    Vehículo
                  </span>
                </button>

                {/* Paso 2: Fecha y Turno */}
                <button
                  type="button"
                  onClick={() => setOpenSection('datetime')}
                  className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group rounded-ui-sm"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      selectedSlot
                        ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/40 shadow-md shadow-emerald-500/30'
                        : openSection === 'datetime'
                        ? 'bg-brand-500 text-slate-950 ring-4 ring-brand-400/30 shadow-md shadow-brand-500/30'
                        : 'bg-surface border border-line-strong text-ink-subtle'
                    }`}
                  >
                    {selectedSlot ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      '2'
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      openSection === 'datetime' ? 'text-brand-300' : 'text-ink-subtle'
                    }`}
                  >
                    Fecha y Hora
                  </span>
                </button>

                {/* Paso 3: Contacto */}
                <button
                  type="button"
                  onClick={() => setOpenSection('contact')}
                  className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group rounded-ui-sm"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      fullName.trim() && phone.trim()
                        ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/40 shadow-md shadow-emerald-500/30'
                        : openSection === 'contact'
                        ? 'bg-brand-500 text-slate-950 ring-4 ring-brand-400/30 shadow-md shadow-brand-500/30'
                        : 'bg-surface border border-line-strong text-ink-subtle'
                    }`}
                  >
                    {fullName.trim() && phone.trim() ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      '3'
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      openSection === 'contact' ? 'text-brand-300' : 'text-ink-subtle'
                    }`}
                  >
                    Tus Datos
                  </span>
                </button>
              </div>
            </div>
            </div>

            {/* ============================================================== */}
            {/* PASO 1: VEHÍCULO (ACORDEÓN ANIMADO) */}
            {/* ============================================================== */}
            <div className="rounded-ui-lg overflow-hidden border border-line bg-surface shadow-soft-sm transition-all duration-300">
              <button
                type="button"
                onClick={() => setOpenSection((prev) => (prev === 'vehicle' ? 'vehicle' : 'vehicle'))}
                className={`w-full p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  openSection === 'vehicle'
                    ? 'bg-brand-900/60 border-b border-line'
                    : 'hover:bg-ink/[0.03]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-ui bg-brand-500/20 text-brand-400 flex items-center justify-center shrink-0 border border-brand-500/30">
                    <Car className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-ink-subtle flex items-center gap-1.5 whitespace-nowrap">
                      <span>Paso 1</span>
                      <span className="text-ink-subtle">•</span>
                      <span>Vehículo</span>
                    </div>
                    <div className="text-sm sm:text-base font-bold text-ink leading-snug line-clamp-2 break-words">
                      {vehicleSummaryDisplay}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-brand-400">
                    ${currentTotal.toLocaleString('es-AR')}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-brand-500/10 text-brand-300 border border-brand-500/20">
                    {openSection === 'vehicle' ? 'Editando' : '✓ Listo'}
                  </span>
                  {openSection === 'vehicle' ? (
                    <ChevronUp className="w-4 h-4 text-ink-subtle" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-subtle" />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {openSection === 'vehicle' && (
                  <motion.div
                    key="vehicle-accordion"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 space-y-4 bg-surface-sunken/40">
                      <VehicleSelector
                        selectedType={vehicleType}
                        onTypeChange={(type) => {
                          const normalized = normalizeVehicleType(type);
                          if (normalized !== normalizeVehicleType(vehicleType)) {
                            setSelectedSlot(null);
                          }
                          setVehicleType(normalized);
                          setTimeout(() => setOpenSection('datetime'), 200);
                        }}
                        onAutoAdvance={() => {
                          setTimeout(() => setOpenSection('datetime'), 200);
                        }}
                        compact
                      />
                      <button
                        type="button"
                        onClick={() => setOpenSection('datetime')}
                        className="w-full min-h-12 py-3 px-4 rounded-ui bg-brand-500/15 hover:bg-brand-500/25 border border-brand-500/30 text-brand-300 font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.99]"
                      >
                        <span>Continuar a Fecha y Turno</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ============================================================== */}
            {/* PASO 2: FECHA Y TURNO (ACORDEÓN ANIMADO) */}
            {/* ============================================================== */}
            <div className="rounded-ui-lg overflow-hidden border border-line bg-surface shadow-soft-sm transition-all duration-300">
              <button
                type="button"
                onClick={() => setOpenSection((prev) => (prev === 'datetime' ? 'datetime' : 'datetime'))}
                className={`w-full p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  openSection === 'datetime'
                    ? 'bg-brand-900/60 border-b border-line'
                    : 'hover:bg-ink/[0.03]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-ui flex items-center justify-center shrink-0 border ${
                      selectedSlot
                        ? 'bg-brand-500/20 text-brand-400 border-brand-500/30'
                        : 'bg-ink/[0.05] text-ink-subtle border-line'
                    }`}
                  >
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-ink-subtle flex items-center gap-1.5 whitespace-nowrap">
                      <span>Paso 2</span>
                      <span className="text-ink-subtle">•</span>
                      <span>Fecha y Horario</span>
                    </div>
                    <div className="text-sm sm:text-base font-bold text-ink leading-snug line-clamp-2 break-words">
                      {selectedSlot
                        ? `${formatDateToAR(selectedDate)} • ${selectedSlot.startTime} a ${selectedSlot.endTime} hs`
                        : selectedDate
                        ? `${formatDateToAR(selectedDate)} • Seleccioná un horario`
                        : 'Elegir día y bloque horario'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                      selectedSlot
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {openSection === 'datetime' ? 'Editando' : selectedSlot ? '✓ Listo' : 'Pendiente'}
                  </span>
                  {openSection === 'datetime' ? (
                    <ChevronUp className="w-4 h-4 text-ink-subtle" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-subtle" />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {openSection === 'datetime' && (
                  <motion.div
                    key="datetime-accordion"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 space-y-4 bg-surface-sunken/40">
                      <CalendarSlotPicker
                        selectedDate={selectedDate}
                        onDateChange={(d) => {
                          setSelectedDate(d);
                          setSelectedSlot(null);
                        }}
                        selectedSlot={selectedSlot}
                        onSlotChange={handleSlotSelect}
                        onSlotSelect={handleSlotSelect}
                        contactRef={step3Ref}
                        vehicleType={vehicleType}
                        compact
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ============================================================== */}
            {/* PASO 3: TUS DATOS (ACORDEÓN ANIMADO) */}
            {/* ============================================================== */}
            <div
              ref={step3Ref}
              id="paso-3-contacto"
              className="scroll-mt-20 rounded-ui-lg overflow-hidden border border-line bg-surface shadow-soft-sm transition-all duration-300"
            >
              <button
                type="button"
                onClick={() => setOpenSection((prev) => (prev === 'contact' ? 'contact' : 'contact'))}
                className={`w-full p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  openSection === 'contact'
                    ? 'bg-brand-900/60 border-b border-line'
                    : 'hover:bg-ink/[0.03]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-ui flex items-center justify-center shrink-0 border ${
                      fullName.trim() && phone.trim()
                        ? 'bg-brand-500/20 text-brand-400 border-brand-500/30'
                        : 'bg-ink/[0.05] text-ink-subtle border-line'
                    }`}
                  >
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-ink-subtle flex items-center gap-1.5 whitespace-nowrap">
                      <span>Paso 3</span>
                      <span className="text-ink-subtle">•</span>
                      <span>Contacto</span>
                    </div>
                    <div className="text-sm sm:text-base font-bold text-ink leading-snug line-clamp-2 break-words">
                      {fullName.trim() ? fullName.trim() : 'Tus Datos'}
                      {phone.trim() ? ` • +54 9 ${phone.replace(/\D/g, '')}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                      fullName.trim() && phone.trim()
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {openSection === 'contact' ? 'Editando' : fullName.trim() && phone.trim() ? '✓ Listo' : 'Pendiente'}
                  </span>
                  {openSection === 'contact' ? (
                    <ChevronUp className="w-4 h-4 text-ink-subtle" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-subtle" />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {openSection === 'contact' && (
                  <motion.div
                    key="contact-accordion"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 space-y-4 bg-surface-sunken/40">
                      {/* Estado de Cuenta / Sesión de Google */}
                      {user ? (
                        <div className="p-2.5 rounded-ui bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                              <span className="text-ink font-bold block truncate">
                                {fullName || user.user_metadata?.full_name || 'Cliente'}
                              </span>
                              <span className="text-xs text-ink-subtle block truncate">{user.email}</span>
                            </div>
                          </div>
                          <span className="shrink-0 text-xs font-bold uppercase text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                            Google Conectado
                          </span>
                        </div>
                      ) : (
                        <div className="p-3 rounded-ui bg-brand-500/10 border border-brand-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="space-y-0.5">
                            <span className="text-xs font-bold text-ink block">
                              ¿Querés guardar tus turnos en tu cuenta?
                            </span>
                            <span className="text-xs text-ink-muted block">
                              Iniciá sesión en 1 solo clic con Google para autorrellenar tus datos.
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleGoogleSignIn('/')}
                            disabled={isSigningInGoogle}
                            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-ui bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                          >
                            <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>Entrar con Google</span>
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Nombre y Apellido */}
                        <div>
                          <label className="text-sm font-semibold text-ink block mb-1.5">
                            Nombre y Apellido *
                          </label>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={80}
                            autoComplete="name"
                            value={fullName}
                            onChange={(e) => {
                              // Eliminar etiquetas o caracteres angulares en tiempo real
                              const clean = e.target.value.replace(/[<>]/g, '').slice(0, 80);
                              setFullName(clean);
                            }}
                            placeholder="Ej: Juan Pérez"
                            className="w-full min-h-12 px-3.5 py-3 text-base rounded-ui bg-surface-sunken border border-line-strong text-ink placeholder-ink-subtle focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/40 transition-colors"
                          />
                        </div>

                        {/* WhatsApp */}
                        <div>
                          <label className="text-sm font-semibold text-ink block mb-1.5">
                            WhatsApp / Celular *
                          </label>
                          <div className="flex min-h-12 rounded-ui bg-surface-sunken border border-line-strong focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-400/40 overflow-hidden transition-colors">
                            <span className="inline-flex items-center px-3.5 bg-ink/[0.04] border-r border-line text-base font-semibold text-brand-300 select-none whitespace-nowrap shrink-0">
                              +54 9
                            </span>
                            <input
                              type="tel"
                              inputMode="tel"
                              required
                              maxLength={18}
                              autoComplete="tel-national"
                              value={phone}
                              onChange={(e) => {
                                let val = e.target.value.replace(/[^\d\s\-]/g, '');
                                val = val.replace(/^(\+?54\s*9?|\+?54)\s*/, '');
                                setPhone(val.slice(0, 18));
                              }}
                              placeholder="260 465-4255"
                              className="w-full min-w-0 px-3 py-3 text-base bg-transparent text-ink placeholder-ink-subtle focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Indicaciones Opcionales */}
                      <div>
                        <label className="text-sm font-semibold text-ink block mb-1.5">
                          Indicaciones Especiales (Opcional)
                        </label>
                        <input
                          type="text"
                          maxLength={300}
                          value={notes}
                          onChange={(e) => {
                            const clean = e.target.value.replace(/[<>]/g, '').slice(0, 300);
                            setNotes(clean);
                          }}
                          placeholder="Ej: Cuidado con llantas, retirar por la tarde"
                          className="w-full min-h-12 px-3.5 py-3 text-base rounded-ui bg-surface-sunken border border-line-strong text-ink placeholder-ink-subtle focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/40 transition-colors"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ============================================================== */}
            {/* SELECTOR DE PAGO INTEGRADO (DOS BOTONES PÍLDORA COMPACTOS) */}
            {/* ============================================================== */}
            <div className="pt-0.5">
              <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
                <span className="text-sm font-semibold text-ink flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-brand-400" />
                  <span>Método de Pago</span>
                </span>
                <span className="text-xs text-ink-subtle">Seleccioná tu forma de abono</span>
              </div>

              <div className="space-y-2">
                {/* Mercado Pago */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setPaymentMethod('MERCADO_PAGO')}
                  className={`w-full p-3.5 sm:p-4 rounded-ui-lg border text-left transition-all duration-200 flex items-center justify-between cursor-pointer ${
                    paymentMethod === 'MERCADO_PAGO'
                      ? 'border-[#009EE3] bg-gradient-to-r from-[#009EE3]/20 via-[#009EE3]/10 to-surface-sunken/90 ring-1 ring-[#009EE3]/50 shadow-soft shadow-[#009EE3]/20'
                      : 'border-line bg-surface-sunken/60 hover:border-[#009EE3]/40 hover:bg-surface/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-ui bg-[#009EE3]/20 border border-[#009EE3]/40 flex items-center justify-center text-[#00c8ff] shrink-0">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-ink">
                        Mercado Pago Oficial
                      </div>
                      <div className="text-xs text-ink-subtle">
                        Tarjetas de débito, crédito o dinero en cuenta
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider shadow-sm shrink-0 ${
                      paymentMethod === 'MERCADO_PAGO'
                        ? 'bg-[#009EE3] text-ink'
                        : 'bg-ink/[0.06] text-ink-subtle'
                    }`}
                  >
                    {paymentMethod === 'MERCADO_PAGO' ? '✓ Seleccionado' : 'Online'}
                  </span>
                </motion.button>

                {/* Efectivo o transferencia */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setPaymentMethod('CASH')}
                  className={`w-full p-3.5 sm:p-4 rounded-ui-lg border text-left transition-all duration-200 flex items-center justify-between cursor-pointer ${
                    paymentMethod === 'CASH'
                      ? 'border-emerald-500 bg-gradient-to-r from-emerald-500/20 via-emerald-600/10 to-surface-sunken/90 ring-1 ring-emerald-500/60 shadow-soft shadow-emerald-500/20'
                      : 'border-line bg-surface-sunken/60 hover:border-emerald-500/40 hover:bg-surface/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl select-none leading-none">💵</span>
                    <div className="text-sm font-bold text-ink leading-tight text-left">
                      <div>Efectivo o</div>
                      <div>transferencia</div>
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full font-bold text-xs uppercase tracking-wider bg-[#10b981] text-slate-950 shadow-sm shrink-0">
                    5% OFF
                  </span>
                </motion.button>
              </div>
            </div>

            {/* ============================================================== */}
            {/* RESUMEN COMPACTO Y BOTÓN DE ACCIÓN DINÁMICO */}
            {/* ============================================================== */}
            <div
              className={`p-3.5 sm:p-4 rounded-ui-lg border transition-all duration-300 space-y-2.5 ${
                paymentMethod === 'MERCADO_PAGO'
                  ? 'bg-surface/80 border-brand-500/30 shadow-soft shadow-brand-900/20'
                  : 'bg-surface/80 border-emerald-500/30 shadow-soft shadow-emerald-950/20'
              }`}
            >
              {/* Línea Resumen de Reserva */}
              <div className="flex items-center justify-between border-b border-line pb-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle block">
                      Total Reserva
                    </span>
                    {paymentMethod === 'CASH' && (
                      <span className="text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        5% OFF
                      </span>
                    )}
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-ink leading-tight flex items-baseline gap-1.5">
                    ${currentTotal.toLocaleString('es-AR')}{' '}
                    <span className="text-xs font-normal text-ink-subtle">ARS</span>
                    {paymentMethod === 'CASH' && (
                      <span className="text-xs line-through text-ink-subtle font-semibold">
                        ${baseVehiclePrice.toLocaleString('es-AR')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right space-y-0.5">
                  <div className="text-xs font-bold text-ink truncate max-w-[170px]">
                    {vehicleSummaryDisplay}
                  </div>
                  <div className="text-xs font-semibold text-brand-400 truncate max-w-[170px]">
                    {selectedSlot ? `${formatDateToAR(selectedDate)} (${selectedSlot.startTime} hs)` : 'Sin turno elegido'}
                  </div>
                </div>
              </div>

              {/* Botón de Acción Dinámico con Efecto Shimmer y Microinteracción */}
              <motion.button
                type="button"
                disabled={submitting || !selectedSlot}
                whileHover={!submitting && selectedSlot ? { scale: 1.02 } : undefined}
                whileTap={!submitting && selectedSlot ? { scale: 0.98 } : undefined}
                onClick={handleSubmitBooking}
                className={`w-full min-h-[3.25rem] py-3.5 px-4 rounded-ui font-bold text-base transition-colors duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-soft relative overflow-hidden ${
                  paymentMethod === 'MERCADO_PAGO'
                    ? 'bg-[#009EE3] hover:bg-[#0089c7] text-ink shadow-[#009EE3]/25'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/25'
                }`}
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>
                      {paymentMethod === 'MERCADO_PAGO'
                        ? 'Conectando con Mercado Pago...'
                        : 'Registrando reserva...'}
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      {paymentMethod === 'MERCADO_PAGO'
                        ? 'Pagar con Mercado Pago'
                        : 'Confirmar Reserva'}
                    </span>
                    {paymentMethod === 'MERCADO_PAGO' ? (
                      <CreditCard className="w-4 h-4" />
                    ) : (
                      <MessageCircle className="w-4 h-4" />
                    )}
                  </>
                )}
              </motion.button>

              <p className="text-xs text-center text-ink-subtle leading-snug">
                {paymentMethod === 'MERCADO_PAGO' ? (
                  <>🔒 Checkout Pro seguro. Guarda tu turno y te redirige a abonar online.</>
                ) : (
                  <>💵 Abonás con <strong>Efectivo o transferencia</strong> (<strong>5% de descuento</strong>). Guarda tu turno, alerta por email y abre <strong>WhatsApp</strong>.</>
                )}
              </p>
            </div>

            {/* SECCIÓN DE PLANES Y SERVICIOS DEBAJO DE LA RESERVA */}
            <section aria-label="Planes y Servicios" className="mt-6 sm:mt-8 pt-2">
              <PlansAccordion initialVehicleType={vehicleType} />
            </section>
          </div>
        </div>
      )}

      {landing.footer}

      {/* Botón Flotante de WhatsApp para Contacto Inmediato */}
      {landing.whatsAppFab}
    </main>
  );

}

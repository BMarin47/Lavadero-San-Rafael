import { NextRequest, NextResponse } from 'next/server';
import {
  BookingService,
  CreateBookingDTO,
  generateWhatsAppCancellationUrl,
} from '@/lib/services/booking.service';
import { EmailService } from '@/lib/services/email.service';
import { parseArgentinaAppointmentDate } from '@/lib/services/reminder.service';
import { createClient } from '@/utils/supabase/server';
import { Pool } from 'pg';
import { prisma } from '@/lib/prisma';
import {
  AllowedBookingDateSchema,
  sanitizePlainText,
  sanitizeEmailInput,
  formatWhatsAppArgPhone,
} from '@/lib/validations/booking.schema';
import { ALLOWED_BOOKING_DATES_MESSAGE } from '@/lib/config';


export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado. Debés iniciar sesión para ver tus reservas.' },
        { status: 401 }
      );
    }

    // 1. Consultar tabla bookings en Supabase
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && bookings) {
      return NextResponse.json({ success: true, source: 'supabase', bookings });
    }

    // 2. Fallback a PostgreSQL directo
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl && (dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://'))) {
      const pool = new Pool({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false },
      });
      const client = await pool.connect();
      try {
        const res = await client.query(
          'SELECT * FROM public.bookings WHERE user_id = $1 ORDER BY created_at DESC',
          [user.id]
        );
        return NextResponse.json({ success: true, source: 'postgresql', bookings: res.rows });
      } finally {
        client.release();
        await pool.end();
      }
    }

    return NextResponse.json({ success: true, bookings: [] });
  } catch (error: any) {
    console.error('[API Bookings GET Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Error al obtener reservas.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = (await request.json()) as CreateBookingDTO;
    const body: CreateBookingDTO = {
      ...rawBody,
      userEmail: sanitizeEmailInput(rawBody.userEmail),
      userFullName: sanitizePlainText(rawBody.userFullName, 80),
      userPhone: formatWhatsAppArgPhone(rawBody.userPhone),
      vehicleBrand: sanitizePlainText(rawBody.vehicleBrand, 60),
      vehicleModel: sanitizePlainText(rawBody.vehicleModel, 60),
      appointmentDate: sanitizePlainText(rawBody.appointmentDate, 20),
      startTime: sanitizePlainText(rawBody.startTime, 10),
      endTime: sanitizePlainText(rawBody.endTime, 10),
      deliveryAddress: rawBody.deliveryAddress
        ? sanitizePlainText(rawBody.deliveryAddress, 150)
        : undefined,
      notes: rawBody.notes ? sanitizePlainText(rawBody.notes, 300) : undefined,
    };

    // Validaciones requeridas de reserva
    if (!body.userEmail || !body.vehicleModel || !body.appointmentDate || !body.startTime || !body.endTime) {
      return NextResponse.json(
        { error: 'Datos incompletos para realizar la reserva. Por favor completá el modelo de vehículo y horario.' },
        { status: 400 }
      );
    }

    const dateValidation = AllowedBookingDateSchema.safeParse(body.appointmentDate);
    if (!dateValidation.success) {
      return NextResponse.json(
        {
          error:
            dateValidation.error.issues[0]?.message || ALLOWED_BOOKING_DATES_MESSAGE,
        },
        { status: 400 }
      );
    }
    body.appointmentDate = dateValidation.data;

    const appBaseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      `${request.nextUrl.protocol}//${request.nextUrl.host}`;


    const result = await BookingService.createBooking(body, appBaseUrl);

    return NextResponse.json(
      {
        success: true,
        message:
          body.paymentMethod === 'CASH'
            ? '¡Turno confirmado con éxito! Abonarás con Efectivo o transferencia al entregar tu vehículo.'
            : result.mpCheckoutUrl
            ? 'Turno reservado temporalmente. Procede al pago con Mercado Pago para asegurar tu lugar.'
            : '¡Turno confirmado exitosamente!',
        data: result,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[API Bookings Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Error procesando la reserva.' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado. Debés iniciar sesión para actualizar reservas.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Faltan parámetros requeridos: id y status son obligatorios.' },
        { status: 400 }
      );
    }

    const normalizedStatus = String(status).toLowerCase().trim();

    // Restricción de Cancelación: Solo si faltan más de 24 horas
    let bookingToCancelData: any = null;
    if (normalizedStatus === 'cancelado') {
      const { data: bookingToCancel } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .maybeSingle();

      bookingToCancelData = bookingToCancel;
      if (!bookingToCancelData) {
        const { data: turnoToCancel } = await supabase
          .from('turnos')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .maybeSingle();
        bookingToCancelData = turnoToCancel;
      }

      const dateToCheck = bookingToCancelData?.date || body.bookingDetails?.date;
      const timeToCheck = bookingToCancelData?.time || body.bookingDetails?.time;

      if (dateToCheck) {
        const appointmentDate = parseArgentinaAppointmentDate(dateToCheck, timeToCheck);
        if (appointmentDate) {
          const diffHours = (appointmentDate.getTime() - Date.now()) / (1000 * 60 * 60);

          if (diffHours < 24) {
            return NextResponse.json(
              {
                error:
                  'La opción de cancelar turno solo está disponible si faltan más de 24 horas para la fecha y hora programada del lavado.',
              },
              { status: 400 }
            );
          }
        }
      }
    }

    // 1. Actualizar en Supabase (tabla bookings)
    let updatedInSupabase = false;
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update({
          status: normalizedStatus,
          estado: normalizedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .maybeSingle();

      if (!error && data) {
        updatedInSupabase = true;
      }
    } catch (sbErr) {
      console.warn('[PATCH /api/bookings Supabase update notice]:', sbErr);
    }

    // 2. Replicar en tabla turnos para consistencia
    try {
      await supabase
        .from('turnos')
        .update({
          estado: normalizedStatus,
        })
        .eq('id', id)
        .eq('user_id', user.id);
    } catch (_) {}

    // 3. Fallback a PostgreSQL remoto si DATABASE_URL existe
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl && (dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://'))) {
      const pool = new Pool({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false },
      });
      const client = await pool.connect();
      try {
        await client.query(
          `UPDATE public.bookings 
           SET status = $1, estado = $1, updated_at = NOW() 
           WHERE id = $2 AND user_id = $3`,
          [normalizedStatus, id, user.id]
        );
        await client.query(
          `UPDATE public.turnos 
           SET estado = $1 
           WHERE id = $2 AND user_id = $3`,
          [normalizedStatus, id, user.id]
        );
      } catch (pgErr) {
        console.warn('[PATCH /api/bookings PG update warning]:', pgErr);
      } finally {
        client.release();
        await pool.end();
      }
    }

    // 4. Si se canceló exitosamente, sincronizar con Prisma y enviar alerta por email UNA SOLA VEZ con Resend
    if (normalizedStatus === 'cancelado') {
      try {
        await prisma.appointment.updateMany({
          where: { id },
          data: { status: 'CANCELLED' },
        });
      } catch (_) {}

      try {
        const clientName =
          bookingToCancelData?.client_name ||
          bookingToCancelData?.nombre_cliente ||
          body.bookingDetails?.nombre_cliente ||
          user.user_metadata?.full_name ||
          user.email?.split('@')[0] ||
          'Cliente';

        const clientEmail =
          bookingToCancelData?.client_email ||
          body.bookingDetails?.client_email ||
          user.email;

        const clientPhone =
          bookingToCancelData?.client_phone ||
          bookingToCancelData?.phone ||
          body.bookingDetails?.phone ||
          user.user_metadata?.phone;

        const vehicle =
          bookingToCancelData?.vehicle_details ||
          bookingToCancelData?.vehiculo ||
          body.bookingDetails?.vehiculo ||
          'Vehículo';

        const category =
          bookingToCancelData?.category ||
          bookingToCancelData?.categoria ||
          body.bookingDetails?.categoria;

        const service =
          bookingToCancelData?.service_type ||
          bookingToCancelData?.servicio ||
          body.bookingDetails?.categoria ||
          'Lavado Completo';

        const date =
          bookingToCancelData?.date ||
          body.bookingDetails?.date ||
          'Fecha programada';

        const time =
          bookingToCancelData?.time ||
          body.bookingDetails?.time ||
          'Horario programado';

        const price =
          bookingToCancelData?.price ||
          bookingToCancelData?.precio ||
          body.bookingDetails?.precio;

        const email =
          clientEmail && clientEmail.includes('@')
            ? clientEmail.trim()
            : 'bruno.marin.soporte@gmail.com';

        console.log('Enviando correo de cancelación a:', email);
        await EmailService.sendCancellationNotification({
          bookingId: String(id),
          clientName,
          clientEmail: email,
          clientPhone,
          vehicle,
          category,
          service,
          date,
          time,
          price,
        });

        const whatsAppUrl = generateWhatsAppCancellationUrl({
          clientPhone,
          clientName,
          vehicle,
          date,
          time,
        });

        return NextResponse.json({
          success: true,
          message: `El estado del turno ha sido actualizado a "${normalizedStatus}".`,
          id,
          status: normalizedStatus,
          updatedInSupabase,
          whatsAppUrl,
        });
      } catch (emailErr) {
        console.error('[Error enviando email de cancelación en /api/bookings]:', emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: `El estado del turno ha sido actualizado a "${normalizedStatus}".`,
      id,
      status: normalizedStatus,
      updatedInSupabase,
    });

  } catch (err: any) {
    console.error('[API Bookings PATCH Server Error]:', err);
    return NextResponse.json(
      { error: err.message || 'Error interno al actualizar la reserva.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado. Debés iniciar sesión para eliminar tus reservas.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Se requiere el parámetro id de la reserva a eliminar.' },
        { status: 400 }
      );
    }

    // 1. Eliminar en Supabase
    try {
      await supabase.from('bookings').delete().eq('id', id).eq('user_id', user.id);
      await supabase.from('turnos').delete().eq('id', id).eq('user_id', user.id);
    } catch (_) {}

    try {
      await prisma.appointment.deleteMany({ where: { id } });
    } catch (_) {}

    // 2. Eliminar en PostgreSQL directo
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl && (dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://'))) {
      const pool = new Pool({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false },
      });
      const client = await pool.connect();
      try {
        await client.query('DELETE FROM public.bookings WHERE id = $1 AND user_id = $2', [id, user.id]);
        await client.query('DELETE FROM public.turnos WHERE id = $1 AND user_id = $2', [id, user.id]);
      } finally {
        client.release();
        await pool.end();
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Reserva eliminada exitosamente.',
      id,
    });
  } catch (err: any) {
    console.error('[API Bookings DELETE Server Error]:', err);
    return NextResponse.json(
      { error: err.message || 'Error interno al eliminar la reserva.' },
      { status: 500 }
    );
  }
}

'use client';

import { Calendar, Check, Loader2 } from 'lucide-react';
import { GoogleIcon } from '@/components/GoogleIcon';
import { Reveal } from './Reveal';

/**
 * Bloque "Reservá tu turno": acceso con Google para entrar al flujo de reserva.
 * Mismos textos y misma acción que la tarjeta de inicio de sesión original.
 */
export function BookingAccess({
  isSigningInGoogle,
  onSignIn,
}: {
  isSigningInGoogle: boolean;
  onSignIn: () => void;
}) {
  return (
    <section id="reservar" aria-labelledby="reservar-title" className="container-site scroll-mt-20 py-6 sm:py-10">
      <Reveal className="card relative mx-auto max-w-3xl overflow-hidden border-brand-400/25 p-6 text-center shadow-soft-lg sm:p-10">
        {/* Brillo superior con gradiente (sin filtro blur, más liviano en celular) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgb(var(--color-brand-500)/0.22),transparent_70%)]"
        />

        <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-ui bg-brand-400/15 text-brand-400">
          <Calendar className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="relative mx-auto max-w-lg space-y-2">
          <h2 id="reservar-title" className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            ¡Reserva tu turno online en 1 minuto!
          </h2>
          <p className="font-semibold text-brand-300">Acceso rápido en 1 solo clic con Google</p>
          <p className="text-ink-muted">
            Inicia sesión de forma transparente con tu cuenta de Google. Sin contraseñas complicadas ni formularios que llenar.
          </p>
        </div>

        <div className="relative mx-auto mt-7 flex max-w-md flex-col items-stretch gap-4">
          {/* Ayuda para quien no está acostumbrado a iniciar sesión */}
          <div className="flex items-start gap-3 rounded-ui border border-brand-400/30 bg-brand-900/40 p-4 text-left">
            <span className="select-none text-2xl leading-none" aria-hidden="true">👋</span>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-brand-300">¿No sabés cómo ingresar?</h3>
              <p className="text-[0.95rem] leading-relaxed text-ink">
                Es muy fácil y seguro: solo{' '}
                <strong className="font-semibold underline decoration-brand-400/60 underline-offset-2">
                  tocá el botón blanco de abajo
                </strong>{' '}
                y elegí tu cuenta. <span className="font-semibold text-brand-300">¡No tenés que inventar ninguna contraseña nueva!</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningInGoogle}
            className="btn-light w-full py-4 text-base sm:text-lg"
          >
            {isSigningInGoogle ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Conectando con Google...</span>
              </>
            ) : (
              <>
                <GoogleIcon className="h-5 w-5 shrink-0" />
                <span>Continuar con Google</span>
              </>
            )}
          </button>

          <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-ink-muted">
            <li className="inline-flex items-center gap-1 font-semibold text-emerald-300">
              <Check className="h-4 w-4" aria-hidden="true" /> 100% Seguro
            </li>
            <li className="inline-flex items-center gap-1">
              <Check className="h-4 w-4 text-ink-subtle" aria-hidden="true" /> Sin contraseñas
            </li>
            <li className="inline-flex items-center gap-1">
              <Check className="h-4 w-4 text-ink-subtle" aria-hidden="true" /> Acceso inmediato
            </li>
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

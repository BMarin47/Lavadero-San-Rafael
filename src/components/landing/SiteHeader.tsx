'use client';

import Link from 'next/link';
import { Droplets, ShieldCheck, User as UserIcon } from 'lucide-react';
import { GoogleIcon } from '@/components/GoogleIcon';

const NAV_LINKS = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#planes', label: 'Planes' },
  { href: '#por-que-elegirnos', label: 'Por qué elegirnos' },
  { href: '#ubicacion', label: 'Ubicación' },
];

export function SiteHeader({
  isLoggedIn,
  isAdmin,
  isSigningInGoogle,
  onSignIn,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
  isSigningInGoogle: boolean;
  onSignIn: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-background/95">
      <div className="container-site flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-ui-sm sm:gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-ui bg-gradient-to-br from-brand-400 sm:h-10 sm:w-10 to-brand-600 text-slate-950 shadow-soft-sm">
            <Droplets className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block truncate font-display text-[0.95rem] font-bold tracking-tight text-ink sm:text-lg">
              Lavadero San Rafael
            </span>
            <span className="block whitespace-nowrap text-[0.66rem] font-semibold uppercase tracking-[0.08em] text-brand-400 sm:text-xs sm:tracking-[0.12em]">
              Detailing & Lavadero
            </span>
          </span>
        </Link>

        {!isLoggedIn && (
          <nav aria-label="Secciones" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="rounded-ui-sm px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 md:inline-flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            Turnos Online Habilitados
          </span>

          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-400 px-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-brand-300"
              title="Acceder al Panel de Superadministrador"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Panel Admin</span>
              <span className="sm:hidden">Admin</span>
            </Link>
          )}

          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line-strong bg-white/[0.06] px-3 text-sm font-semibold text-ink transition-colors hover:bg-white/[0.12]"
              title="Ir a mi cuenta"
              aria-label="Mi Cuenta"
            >
              <UserIcon className="h-4 w-4 text-brand-400" aria-hidden="true" />
              <span className="hidden sm:inline">Mi Cuenta</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningInGoogle}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-3.5 text-sm sm:px-4 font-semibold text-slate-900 shadow-soft-sm transition-colors hover:bg-slate-100 disabled:opacity-60"
              title="Iniciar Sesión con Google"
            >
              <GoogleIcon className="hidden h-4 w-4 shrink-0 min-[400px]:block" />
              <span>{isSigningInGoogle ? 'Conectando...' : 'Iniciar Sesión'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

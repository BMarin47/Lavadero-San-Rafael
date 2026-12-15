/**
 * Contenido editable de la portada que todavía FALTA cargar.
 * Mientras estas listas estén vacías, la página muestra espacios de reemplazo
 * prolijos en vez de fotos o reseñas inventadas.
 */

export interface GalleryItem {
  /** Ruta dentro de /public, ej: '/galeria/hilux-antes.jpg' (JPG/PNG: Next las sirve en AVIF/WebP) */
  beforeSrc: string;
  afterSrc: string;
  /** Texto alternativo descriptivo, ej: 'Toyota Hilux gris con barro en los laterales' */
  beforeAlt: string;
  afterAlt: string;
  /** Título corto, ej: 'Hilux – lavado completo' */
  caption: string;
}

export interface Testimonial {
  /** Texto textual de la reseña real (ej. copiada de Google Maps) */
  quote: string;
  author: string;
  /** Opcional: de dónde viene la reseña, ej: 'Google' */
  source?: string;
  /** Opcional: 1 a 5 */
  rating?: number;
}

/** Fotos reales de antes y después. Agregar acá cuando estén disponibles. */
export const GALLERY: GalleryItem[] = [];

/** Opiniones reales de clientes. No cargar reseñas inventadas. */
export const TESTIMONIALS: Testimonial[] = [];

/**
 * Dirección del local para el mapa. Si queda vacía, se muestra la ciudad sin mapa.
 * Ej: 'Av. Hipólito Yrigoyen 1234, San Rafael, Mendoza'
 */
export const LOCATION = {
  address: '',
  /** Opcional: enlace "Cómo llegar" de Google Maps (Compartir → Copiar enlace) */
  mapsUrl: '',
};

/** Horarios de atención, mismos datos que BRAND_CONFIG.businessHoursText, en formato de lista. */
export const OPENING_HOURS = [
  { days: 'Lunes a Viernes', hours: '09:00 a 13:00 y 16:00 a 20:00 hs' },
  { days: 'Sábados', hours: '09:00 a 13:00 hs' },
  { days: 'Domingos', hours: 'Cerrado' },
] as const;

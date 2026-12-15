import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    // Las fotos que se agreguen con next/image se sirven en AVIF/WebP automáticamente
    formats: ['image/avif', 'image/webp'],
  },
  // Next 15 manda las meta tags al final del <body> a los navegadores comunes
  // (solo a los bots las pone en el <head>). Así quedan siempre en el <head>,
  // que es donde las leen Lighthouse, WhatsApp y otras redes al compartir el enlace.
  htmlLimitedBots: /.*/,
};

export default nextConfig;

import { BRAND_CONFIG } from '@/lib/config';
import { DEFAULT_WHATSAPP_MESSAGE, WhatsAppIcon, whatsAppLink } from './WhatsAppIcon';

/** Botón flotante de WhatsApp: siempre visible, con área táctil grande en celular. */
export function WhatsAppFab() {
  return (
    <a
      href={whatsAppLink(DEFAULT_WHATSAPP_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Consultar por WhatsApp (${BRAND_CONFIG.whatsappDisplay})`}
      title={`Consultar por WhatsApp (${BRAND_CONFIG.whatsappDisplay})`}
      className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-whatsapp pl-4 pr-5 font-semibold text-[#05290f] shadow-[0_10px_30px_-6px_rgba(37,211,102,0.55)] transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-whatsapp-hover active:scale-95 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon className="h-6 w-6 transition-transform duration-200 group-hover:rotate-[-8deg]" />
      <span>WhatsApp</span>
    </a>
  );
}

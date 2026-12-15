import { createClient } from '@/utils/supabase/server';
import HomeClient from './HomeClient';
import { Hero } from '@/components/landing/Hero';
import { Services } from '@/components/landing/Services';
import { WhyUs } from '@/components/landing/WhyUs';
import { Gallery } from '@/components/landing/Gallery';
import { Testimonials } from '@/components/landing/Testimonials';
import { Location } from '@/components/landing/Location';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { WhatsAppFab } from '@/components/landing/WhatsAppFab';

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Secciones estáticas renderizadas en el servidor (sin costo de JavaScript en el celular)
  return (
    <HomeClient
      initialUser={user}
      landing={{
        hero: <Hero />,
        services: <Services />,
        afterPlans: (
          <>
            <WhyUs />
            <Gallery />
            <Testimonials />
            <Location />
          </>
        ),
        footer: <SiteFooter showSectionLinks={!user} />,
        whatsAppFab: <WhatsAppFab />,
      }}
    />
  );
}

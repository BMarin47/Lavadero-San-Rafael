-- =========================================================================
-- Migración: Actualización de tarifas (+$1.500 en todas las categorías y planes)
-- Proyecto: Lavadero San Rafael
-- Sincroniza la tabla public."SubscriptionPlan" con src/lib/config.ts y prisma/seed.ts
-- =========================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'SubscriptionPlan'
  ) THEN
    -- AUTOS (Base $25.000)
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 41000 WHERE "code" = 'PLATA' AND "vehicleType" = 'CAR';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 59000 WHERE "code" = 'ORO' AND "vehicleType" = 'CAR';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 78000 WHERE "code" = 'PLATINO' AND "vehicleType" = 'CAR';

    -- SUV (Base $29.500)
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 48500 WHERE "code" = 'PLATA' AND "vehicleType" = 'SUV';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 70500 WHERE "code" = 'ORO' AND "vehicleType" = 'SUV';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 93000 WHERE "code" = 'PLATINO' AND "vehicleType" = 'SUV';

    -- CAMIONETAS / PICKUP (Base $35.000)
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 58000 WHERE "code" = 'PLATA' AND "vehicleType" = 'PICKUP';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 84500 WHERE "code" = 'ORO' AND "vehicleType" = 'PICKUP';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 112000 WHERE "code" = 'PLATINO' AND "vehicleType" = 'PICKUP';

    -- CAMIONETA GRANDE / LARGE_PICKUP (Base $41.000)
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 68500 WHERE "code" = 'PLATA' AND "vehicleType" = 'LARGE_PICKUP';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 100000 WHERE "code" = 'ORO' AND "vehicleType" = 'LARGE_PICKUP';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 132000 WHERE "code" = 'PLATINO' AND "vehicleType" = 'LARGE_PICKUP';

    -- TRAFIC / UTILITARIO / UTILITY (Base $48.000)
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 80500 WHERE "code" = 'PLATA' AND "vehicleType" = 'UTILITY';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 118000 WHERE "code" = 'ORO' AND "vehicleType" = 'UTILITY';
    UPDATE public."SubscriptionPlan" SET "monthlyPrice" = 156000 WHERE "code" = 'PLATINO' AND "vehicleType" = 'UTILITY';
  END IF;
END
$$;

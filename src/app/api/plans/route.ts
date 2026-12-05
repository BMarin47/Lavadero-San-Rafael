import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  PLANS_PRICES,
  PlanCode,
  normalizeVehicleType,
} from '@/lib/config';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vehicleType = searchParams.get('vehicleType') || 'CAR';

    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        vehicleType,
        isActive: true,
      },
      orderBy: { monthlyPrice: 'asc' },
    });

    const normalizedVehicle = normalizeVehicleType(vehicleType);
    const syncedPlans = plans.map((plan) => {
      const code = String(plan.code || '').toUpperCase() as PlanCode;
      const configuredPrice = PLANS_PRICES[code]?.[normalizedVehicle];
      return {
        ...plan,
        monthlyPrice: configuredPrice ?? plan.monthlyPrice,
      };
    });

    return NextResponse.json(syncedPlans);
  } catch (error: any) {
    console.error('[Plans API Error]:', error);
    return NextResponse.json({ error: 'Error obteniendo catálogo de planes.' }, { status: 500 });
  }
}

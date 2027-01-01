import { RATES, SCALING, VmSize } from './config';

export type ScalingHour = {
  hour: number;
  trafficRps: number;
  requiredNow: number; // instances needed to serve this hour at target utilisation
  dynamicInstances: number; // instances actually serving under dynamic scaling (with delay)
  fixedInstances: number; // instances needed if fixed-provisioned for peak
  slaBreach: boolean; // dynamic scaling cannot yet serve this hour
};

export type ScalingResult = {
  hours: ScalingHour[];
  fixedMonthlyCost: number;
  dynamicMonthlyCost: number;
  fixedTotalInstanceHours: number;
  dynamicTotalInstanceHours: number;
  wastePercent: number;
  moneySaved: number;
  slaBreachHours: number;
  capacityPerInstance: number;
};

// Instances = ceil(requests/sec / (capacity x 0.70)), never below 1
export function instancesRequired(rps: number, capacityPerInstance: number): number {
  return Math.max(SCALING.minInstances, Math.ceil(rps / (capacityPerInstance * SCALING.targetUtilisation)));
}

export function simulateScaling(traffic: number[], size: VmSize = 'medium'): ScalingResult {
  const capacityPerInstance = RATES.iaas[size].capacityRps;
  const ratePerHour = RATES.iaas[size].ratePerHour;

  const required = traffic.map((rps) => instancesRequired(rps, capacityPerInstance));
  const peak = Math.max(...required);

  // Dynamic scaling: one-hour delay — if required[t] > running[t-1], we provision at
  // hour t and the new capacity only serves from hour t+1.
  const dynamic: number[] = [];
  let running: number = SCALING.minInstances;
  for (let t = 0; t < traffic.length; t++) {
    if (required[t] > running) {
      // scale-up triggered now, but new capacity starts next hour
      dynamic[t] = running;
      running = required[t];
    } else if (t > 0 && required[t] < dynamic[t - 1]) {
      // scale down (no delay modelled)
      running = Math.max(required[t], SCALING.minInstances);
      dynamic[t] = running;
    } else {
      dynamic[t] = running;
    }
  }

  const hours: ScalingHour[] = traffic.map((rps, h) => ({
    hour: h,
    trafficRps: rps,
    requiredNow: required[h],
    dynamicInstances: dynamic[h],
    fixedInstances: peak,
    slaBreach: dynamic[h] < required[h],
  }));

  const fixedTotalInstanceHours = peak * traffic.length;
  const dynamicTotalInstanceHours = dynamic.reduce((a, b) => a + b, 0);
  const fixedMonthlyCost = fixedTotalInstanceHours * ratePerHour;
  const dynamicMonthlyCost = dynamicTotalInstanceHours * ratePerHour;
  const wastePercent = fixedTotalInstanceHours > 0 ? ((fixedTotalInstanceHours - dynamicTotalInstanceHours) / fixedTotalInstanceHours) * 100 : 0;

  return {
    hours,
    fixedMonthlyCost,
    dynamicMonthlyCost,
    fixedTotalInstanceHours,
    dynamicTotalInstanceHours,
    wastePercent,
    moneySaved: fixedMonthlyCost - dynamicMonthlyCost,
    slaBreachHours: hours.filter((h) => h.slaBreach).length,
    capacityPerInstance,
  };
}

// Mixed plan: reserved instances cover the base load (cheapest floor), on-demand
// covers everything above it. Search every possible reserved-instance count 0..peak
// and return the cheapest combination.
export type MixedPlanResult = {
  reservedCount: number;
  onDemandPeak: number;
  reservedMonthly: number;
  onDemandMonthly: number;
  totalMonthly: number;
  perHour: {
    hour: number;
    reserved: number;
    onDemand: number;
    cost: number;
  }[];
};

export function cheapestMixedPlan(traffic: number[], size: VmSize = 'medium'): MixedPlanResult {
  const capacityPerInstance = RATES.iaas[size].capacityRps;
  const ratePerHour = RATES.iaas[size].ratePerHour;
  const required = traffic.map((rps) => instancesRequired(rps, capacityPerInstance));
  const peak = Math.max(...required);
  const hours = traffic.length;

  let best: MixedPlanResult | null = null;

  for (let reserved = 0; reserved <= peak; reserved++) {
    const reservedMonthly = reserved * ratePerHour * RATES.reservedHoursPerMonth * (1 - RATES.reservedDiscount);
    const onDemandByHour = required.map((r) => Math.max(0, r - reserved));
    const onDemandHours = onDemandByHour.reduce((a, b) => a + b, 0);
    const onDemandMonthly = onDemandHours * ratePerHour;
    const total = reservedMonthly + onDemandMonthly;

    if (!best || total < best.totalMonthly) {
      best = {
        reservedCount: reserved,
        onDemandPeak: Math.max(...onDemandByHour, 0),
        reservedMonthly,
        onDemandMonthly,
        totalMonthly: total,
        perHour: required.map((r, h) => ({
          hour: h,
          reserved,
          onDemand: onDemandByHour[h],
          cost: reserved * ratePerHour * (1 - RATES.reservedDiscount) + onDemandByHour[h] * ratePerHour,
        })),
      };
    }
  }

  return best!;
}

// Break-even: cumulative on-premise cost vs cumulative cloud cost per month.
export type BreakEvenPoint = {
  month: number;
  onPremiseCumulative: number;
  cloudCumulative: number;
};

export function breakEvenChart(cloudMonthlyCost: number, months: number = 60): BreakEvenPoint[] {
  const onPremPerMonth = RATES.onPremise.monthlyPowerAndUpkeep;
  const points: BreakEvenPoint[] = [];
  for (let m = 1; m <= months; m++) {
    points.push({
      month: m,
      onPremiseCumulative: RATES.onPremise.oneTimeServerCost + onPremPerMonth * m,
      cloudCumulative: cloudMonthlyCost * m,
    });
  }
  return points;
}

export function breakEvenMonth(cloudMonthlyCost: number): number | null {
  if (cloudMonthlyCost <= 0) return null;
  const m = RATES.onPremise.oneTimeServerCost / (cloudMonthlyCost - RATES.onPremise.monthlyPowerAndUpkeep);
  return m > 0 && isFinite(m) ? Math.ceil(m) : null;
}

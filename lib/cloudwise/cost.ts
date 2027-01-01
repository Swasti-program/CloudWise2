import {
  HOURS_PER_MONTH,
  RATES,
  WorkloadInput,
} from './config';

export type CostLine = {
  key: string;
  label: string;
  detail: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
};

export type PlanCost = {
  key: string;
  label: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
  monthly: number;
  effectiveMonthly: number; // amortised one-time costs included
  notes: string;
};

function storageAndTransferCost(input: WorkloadInput) {
  return {
    storage: input.storageGb * RATES.storagePerGbPerMonth,
    transfer: input.transferGb * RATES.dataTransferOutPerGb,
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function calcIaaS(input: WorkloadInput, size: 'small' | 'medium' | 'large') {
  const vm = RATES.iaas[size];
  const peakRps = Math.max(...input.traffic);
  // Instances for peak traffic at 70% target utilisation, never below 1
  const instances = Math.max(1, Math.ceil(peakRps / (vm.capacityRps * 0.7)));
  const compute = instances * vm.ratePerHour * HOURS_PER_MONTH;
  const { storage, transfer } = storageAndTransferCost(input);
  return { instances, peakRps, compute, storage, transfer, total: compute + storage + transfer };
}

export function calcReservedIaaS(input: WorkloadInput, size: 'small' | 'medium' | 'large') {
  const onDemand = calcIaaS(input, size);
  const compute = onDemand.instances * RATES.iaas[size].ratePerHour * RATES.reservedHoursPerMonth * (1 - RATES.reservedDiscount);
  const { storage, transfer } = storageAndTransferCost(input);
  return { ...onDemand, compute, storage, transfer, total: compute + storage + transfer };
}

export function calcPaaS(input: WorkloadInput) {
  const peakRps = Math.max(...input.traffic);
  const instances = Math.max(1, Math.ceil(peakRps / (RATES.paas.capacityRpsPerInstance * 0.7)));
  const compute = instances * RATES.paas.ratePerHourPerInstance * HOURS_PER_MONTH;
  const { storage, transfer } = storageAndTransferCost(input);
  return { instances, peakRps, compute, storage, transfer, total: compute + storage + transfer };
}

export function calcSaaS(input: WorkloadInput) {
  const compute = input.numUsers * RATES.saas.ratePerUserPerMonth;
  const { storage, transfer } = storageAndTransferCost(input);
  return { compute, storage, transfer, total: compute + storage + transfer };
}

export function calcOnPremise(input: WorkloadInput) {
  // One-time server cost amortised over 36 months
  const serverAmortised = RATES.onPremise.oneTimeServerCost / RATES.onPremise.amortizeMonths;
  const compute = serverAmortised + RATES.onPremise.monthlyPowerAndUpkeep;
  // On-premise has no cloud storage / egress charges
  return { compute, storage: 0, transfer: 0, total: compute };
}

// Full cost comparison across all five plans
export function compareAllPlans(input: WorkloadInput): PlanCost[] {
  const plans: PlanCost[] = [];

  const iaas = calcIaaS(input, 'medium');
  plans.push({
    key: 'iaas',
    label: 'On-Demand IaaS (Medium VM)',
    compute: iaas.compute,
    storage: iaas.storage,
    transfer: iaas.transfer,
    total: iaas.total,
    monthly: iaas.total,
    effectiveMonthly: iaas.total,
    notes: `${iaas.instances} x Medium VM at ₹${RATES.iaas.medium.ratePerHour}/hr for ${HOURS_PER_MONTH} hrs/month`,
  });

  const reserved = calcReservedIaaS(input, 'medium');
  plans.push({
    key: 'reserved',
    label: `Reserved IaaS (40% off, ${RATES.reservedHoursPerMonth} hrs)`,
    compute: reserved.compute,
    storage: reserved.storage,
    transfer: reserved.transfer,
    total: reserved.total,
    monthly: reserved.total,
    effectiveMonthly: reserved.total,
    notes: `Same ${reserved.instances} x Medium VM reserved at 40% discount, billed all ${RATES.reservedHoursPerMonth} hours`,
  });

  const paas = calcPaaS(input);
  plans.push({
    key: 'paas',
    label: 'PaaS (Managed Platform)',
    compute: paas.compute,
    storage: paas.storage,
    transfer: paas.transfer,
    total: paas.total,
    monthly: paas.total,
    effectiveMonthly: paas.total,
    notes: `${paas.instances} instance(s) at ₹${RATES.paas.ratePerHourPerInstance}/hr, 150 req/s capacity each`,
  });

  const saas = calcSaaS(input);
  plans.push({
    key: 'saas',
    label: 'SaaS (Per User)',
    compute: saas.compute,
    storage: saas.storage,
    transfer: saas.transfer,
    total: saas.total,
    monthly: saas.total,
    effectiveMonthly: saas.total,
    notes: `${input.numUsers} users x ₹${RATES.saas.ratePerUserPerMonth} per user/month, unlimited capacity`,
  });
  const onPrem = calcOnPremise(input);
  plans.push({
    key: 'onprem',
    label: 'On-Premise (Own Server)',
    compute: onPrem.compute,
    storage: onPrem.storage,
    transfer: onPrem.transfer,
    total: onPrem.total,
    monthly: onPrem.total,
    effectiveMonthly: onPrem.total,
    notes: `₹${RATES.onPremise.oneTimeServerCost.toLocaleString('en-IN')} server over 36 months + ₹${RATES.onPremise.monthlyPowerAndUpkeep}/mo power & upkeep`,
  });

  return plans;
}

// Cheapest plan overall
export function cheapestPlan(plans: PlanCost[]): PlanCost {
  return plans.reduce((best, p) => (p.total < best.total ? p : best), plans[0]);
}

// Monthly savings of a plan vs the most expensive option
export function savingsVsWorst(plans: PlanCost[]): number {
  const worst = plans.reduce((max, p) => (p.total > max.total ? p : max), plans[0]);
  return worst.total - cheapestPlan(plans).total;
}

export function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

export type EstimateResult = {
  input: WorkloadInput;
  plans: PlanCost[];
  cheapest: PlanCost;
  savingsVsWorst: number;
  peakRps: number;
};

export function estimate(input: WorkloadInput): EstimateResult {
  const plans = compareAllPlans(input);
  const cheapest = cheapestPlan(plans);
  return {
    input,
    plans,
    cheapest,
    savingsVsWorst: savingsVsWorst(plans),
    peakRps: Math.max(...input.traffic),
  };
}

// Single source of truth for every rate, parameter and template used by the app.
// All calculations in lib/cloudwise/* read from this file only.

export const RATES = {
  iaas: {
    small: { name: 'Small VM', ratePerHour: 4, capacityRps: 100 },
    medium: { name: 'Medium VM', ratePerHour: 8, capacityRps: 200 },
    large: { name: 'Large VM', ratePerHour: 16, capacityRps: 400 },
  },
  reservedDiscount: 0.4,
  reservedHoursPerMonth: 720,
  paas: { ratePerHourPerInstance: 6, capacityRpsPerInstance: 150, scaleStep: 1 },
  saas: { ratePerUserPerMonth: 150 },
  onPremise: {
    oneTimeServerCost: 240000,
    amortizeMonths: 36,
    monthlyPowerAndUpkeep: 3000,
  },
  storagePerGbPerMonth: 2,
  dataTransferOutPerGb: 5,
} as const;

// Elastic scaling simulator parameters
export const SCALING = {
  targetUtilisation: 0.7,
  minInstances: 1,
  scaleUpDelayHours: 1, // a new instance starts serving the hour AFTER it is needed
} as const;

export const HOURS_PER_MONTH = 720;

export type VmSize = keyof typeof RATES.iaas;
export type ServiceModel = 'IaaS' | 'PaaS' | 'SaaS' | 'On-Premise';
export type DeploymentModel = 'Public' | 'Private' | 'Hybrid' | 'Community';

// Predefined 24-hour traffic templates (requests per second, hour 0..23)
export const TRAFFIC_TEMPLATES: Record<string, { label: string; description: string; traffic: number[] }> = {
  collegeErp: {
    label: 'College ERP',
    description: 'Peak during class hours, quiet at night',
    traffic: [
      5, 3, 2, 2, 2, 4, 12, 40, 95, 120, 110, 90, 80, 100, 115, 105, 70, 40, 25, 18, 14, 10, 8, 6,
    ],
  },
  foodDelivery: {
    label: 'Food Delivery',
    description: 'Lunch and dinner rush spikes',
    traffic: [
      10, 6, 4, 3, 3, 8, 20, 35, 50, 60, 80, 120, 140, 90, 60, 55, 65, 90, 130, 150, 120, 70, 35, 18,
    ],
  },
  ecommerce: {
    label: 'E-commerce',
    description: 'Steady all day with evening peak',
    traffic: [
      30, 22, 18, 15, 15, 25, 45, 70, 90, 100, 105, 110, 115, 110, 105, 100, 110, 125, 140, 135, 115, 90, 65, 45,
    ],
  },
  custom: {
    label: 'Custom Traffic Pattern',
    description: 'Enter your own 24 hourly values',
    traffic: Array.from({ length: 24 }, (_, i) => (i >= 9 && i <= 17 ? 60 : 10)),
  },
};

export type WorkloadInput = {
  numUsers: number;
  storageGb: number;
  transferGb: number;
  osControl: boolean;
  campusOnly: boolean;
  traffic: number[];
};

export const WORKLOAD_LIMITS = {
  numUsers: { min: 1, max: 100000 },
  storageGb: { min: 0, max: 1000000 },
  transferGb: { min: 0, max: 1000000 },
  trafficValue: { min: 0, max: 100000 },
  trafficLength: 24,
} as const;

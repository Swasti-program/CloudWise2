import { DeploymentModel, ServiceModel, WorkloadInput } from './config';

export type Recommendation = {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  reasons: string[];
};

// Deterministic rule-based recommendation engine.
// OS control wins over ready-to-use; campus-only data drives the deployment model.
export function recommend(input: WorkloadInput): Recommendation {
  const reasons: string[] = [];
  let serviceModel: ServiceModel;

  if (input.osControl) {
    serviceModel = 'IaaS';
    reasons.push(
      'You need OS-level control, so a full virtual machine is required — IaaS gives you root access to configure the operating system, while PaaS and SaaS manage the OS for you.'
    );
  } else if (input.campusOnly) {
    serviceModel = 'PaaS';
    reasons.push(
      'You want the application platform managed (runtime, scaling, patching) without managing servers yourself — PaaS fits this middle ground between IaaS and SaaS.'
    );
  } else {
    serviceModel = 'SaaS';
    reasons.push(
      'With no OS-level control needed and no campus-only restriction, SaaS is the simplest option — a ready-to-use application priced per user with zero servers to manage.'
    );
  }

  let deploymentModel: DeploymentModel;
  if (input.campusOnly) {
    deploymentModel = 'Hybrid';
    reasons.push(
      'Your data must stay on campus, so a pure public cloud is not allowed. Hybrid keeps the sensitive data on a private on-campus component while using the public cloud for the elastic, public-facing parts of the workload.'
    );
  } else {
    deploymentModel = 'Public';
    reasons.push(
      'Your data has no campus-only restriction, so the public cloud is the cheapest and most elastic option — you pay only for what you use and can scale on demand.'
    );
  }

  const peak = Math.max(...input.traffic);
  const low = Math.min(...input.traffic);
  if (peak / Math.max(1, low) > 5) {
    reasons.push(
      'Your traffic varies sharply across the day, so an elastic model (auto-scaling VMs or SaaS with unlimited capacity) avoids paying for idle peak capacity around the clock.'
    );
  }

  return { serviceModel, deploymentModel, reasons };
}

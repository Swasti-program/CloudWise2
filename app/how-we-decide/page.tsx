import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/cloudwise/stat-card';
import { RATES, SCALING } from '@/lib/cloudwise/config';
import { CheckCircle2 } from 'lucide-react';

const RULES = [
  {
    title: '1. OS-level control → IaaS',
    body: `If you answered Yes to OS-level control, we recommend IaaS. Only IaaS gives you a full virtual machine where you pick and configure the operating system yourself (Small ₹${RATES.iaas.small.ratePerHour}/hr · Medium ₹${RATES.iaas.medium.ratePerHour}/hr · Large ₹${RATES.iaas.large.ratePerHour}/hr). PaaS and SaaS hide the OS from you, so they are impossible choices when you need root access.`,
  },
  {
    title: '2. No OS control but campus data → PaaS',
    body: 'If you do not need OS control but your data must stay on campus, we recommend PaaS: you still deploy your own application (which suits a restricted, on-campus footprint) while the platform manages runtime, patching and scaling for you.',
  },
  {
    title: '3. No OS control and no restrictions → SaaS',
    body: `If you need neither OS control nor on-campus data, we recommend SaaS at ₹${RATES.saas.ratePerUserPerMonth} per user per month. It is the simplest model: a ready-to-use application with unlimited capacity and zero servers to operate.`,
  },
  {
    title: '4. Campus-only data → Hybrid deployment',
    body: 'A Yes to "data must stay on campus" rules out a pure public cloud. We recommend Hybrid: sensitive data and processing stay on a private on-campus component, while the elastic, public-facing parts of the workload run in the public cloud where scaling is cheapest.',
  },
  {
    title: '5. No campus restriction → Public deployment',
    body: 'If your data can live anywhere, the Public cloud wins: it is the cheapest, most elastic option and you never pay for idle hardware.',
  },
  {
    title: '6. Spiky traffic → elastic models win',
    body: 'When your peak traffic is more than 5× your quietest hour, we note that auto-scaling IaaS/PaaS or SaaS avoids paying peak-hour prices around the clock. You can prove this on the Elastic Scaling Simulator page.',
  },
];

const COST_RULES = [
  `IaaS VMs: Small ₹${RATES.iaas.small.ratePerHour}/hr (${RATES.iaas.small.capacityRps} req/s), Medium ₹${RATES.iaas.medium.ratePerHour}/hr (${RATES.iaas.medium.capacityRps} req/s), Large ₹${RATES.iaas.large.ratePerHour}/hr (${RATES.iaas.large.capacityRps} req/s).`,
  `Reserved IaaS: ${RATES.reservedDiscount * 100}% discount, charged for all ${RATES.reservedHoursPerMonth} hours per month.`,
  `PaaS: ₹${RATES.paas.ratePerHourPerInstance}/hr per instance, ${RATES.paas.capacityRpsPerInstance} req/s capacity each, scaling one instance at a time.`,
  `SaaS: ₹${RATES.saas.ratePerUserPerMonth} per user per month, unlimited capacity.`,
  `On-premise: ₹${RATES.onPremise.oneTimeServerCost.toLocaleString('en-IN')} one-time server cost amortised over ${RATES.onPremise.amortizeMonths} months, plus ₹${RATES.onPremise.monthlyPowerAndUpkeep}/mo power and upkeep.`,
  `Storage: ₹${RATES.storagePerGbPerMonth} per GB per month. Data transfer out: ₹${RATES.dataTransferOutPerGb} per GB.`,
];

const SCALING_RULES = [
  `Instances = Ceiling(requests per second ÷ (instance capacity × ${(SCALING.targetUtilisation * 100).toFixed(0)}%)) — never below ${SCALING.minInstances}.`,
  `Scale-up delay of ${SCALING.scaleUpDelayHours} hour: a new instance starts serving traffic only from the next hour, which is what causes SLA breach hours.`,
  'Fixed provisioning runs the peak-hour instance count for all 24 hours; dynamic scaling adds and removes instances as needed.',
];

export default function HowWeDecidePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="How We Decide"
        description="Every rule the recommendation engine and calculators use, in plain English. Nothing is hidden — the same logic runs in the API at /api/estimate."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Service &amp; deployment model rules</CardTitle>
          <CardDescription>Applied in order, first match wins.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {RULES.map((r) => (
            <div key={r.title} className="flex gap-3 rounded-lg border border-border/60 bg-secondary/30 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
              <div>
                <p className="font-medium">{r.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cost calculation rules (ABES Cloud rate card)</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {COST_RULES.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" /> {r}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Elastic scaling rules</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {SCALING_RULES.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" /> {r}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

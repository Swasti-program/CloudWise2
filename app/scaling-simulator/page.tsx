'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { WorkloadForm } from '@/components/cloudwise/workload-form';
import { PageHeader, StatCard } from '@/components/cloudwise/stat-card';
import { TrafficInstancesChart, MixedPlanChart } from '@/components/cloudwise/charts';
import { WorkloadInput, RATES, SCALING } from '@/lib/cloudwise/config';
import { MixedPlanResult, ScalingResult, cheapestMixedPlan, simulateScaling } from '@/lib/cloudwise/scaling';
import { formatINR } from '@/lib/cloudwise/cost';
import { AlertTriangle, Clock, Gauge, PiggyBank, TrendingDown } from 'lucide-react';

export default function ScalingSimulatorPage() {
  const [scaling, setScaling] = useState<ScalingResult | null>(null);
  const [mixed, setMixed] = useState<MixedPlanResult | null>(null);
  const [input, setInput] = useState<WorkloadInput | null>(null);

  const run = (inp: WorkloadInput) => {
    setInput(inp);
    setScaling(simulateScaling(inp.traffic, 'medium'));
    setMixed(cheapestMixedPlan(inp.traffic, 'medium'));
  };

  const vm = RATES.iaas.medium;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Elastic Scaling Simulator"
        description={`Watch dynamic auto-scaling fight fixed peak provisioning hour by hour. Target utilisation ${(SCALING.targetUtilisation * 100).toFixed(0)}%, minimum ${SCALING.minInstances} instance, scale-up delay ${SCALING.scaleUpDelayHours} hour(s) on ${vm.name}s (${vm.capacityRps} req/s each, ₹${vm.ratePerHour}/hr).`}
      />

      <WorkloadForm onCalculated={run} />

      {scaling && input && mixed && (
        <div className="animate-fade-up space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Over-Provisioning Waste" value={`${scaling.wastePercent.toFixed(1)}%`} icon={Gauge} hint="Fixed provisioning vs dynamic" accent="rose" />
            <StatCard title="Saved by Scaling" value={formatINR(scaling.moneySaved)} icon={PiggyBank} hint={`${formatINR(scaling.dynamicMonthlyCost)} vs ${formatINR(scaling.fixedMonthlyCost)} fixed`} accent="green" />
            <StatCard title="SLA Breach Hours" value={`${scaling.slaBreachHours} h`} icon={AlertTriangle} hint={`Caused by the ${SCALING.scaleUpDelayHours}-hour scale-up delay`} accent="amber" />
            <StatCard title="Dynamic Instance-Hours" value={scaling.dynamicTotalInstanceHours.toLocaleString('en-IN')} icon={TrendingDown} hint={`vs ${scaling.fixedTotalInstanceHours.toLocaleString('en-IN')} fixed`} accent="cyan" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Traffic vs instances, hour by hour</CardTitle>
              <CardDescription>Bars show dynamically scaled instances, the red step line shows fixed peak provisioning, the blue line is traffic.</CardDescription>
            </CardHeader>
            <CardContent>
              <TrafficInstancesChart hours={scaling.hours} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Hourly detail</CardTitle>
              <CardDescription>SLA breach hours happen when traffic spikes and the one-hour delay has not caught up yet.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hour</TableHead>
                    <TableHead className="text-right">Traffic (req/s)</TableHead>
                    <TableHead className="text-right">Instances required</TableHead>
                    <TableHead className="text-right">Dynamic scaling</TableHead>
                    <TableHead className="text-right">Fixed (peak)</TableHead>
                    <TableHead>SLA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scaling.hours.map((h) => (
                    <TableRow key={h.hour}>
                      <TableCell>{h.hour}:00</TableCell>
                      <TableCell className="text-right">{h.trafficRps}</TableCell>
                      <TableCell className="text-right">{h.requiredNow}</TableCell>
                      <TableCell className="text-right">{h.dynamicInstances}</TableCell>
                      <TableCell className="text-right">{h.fixedInstances}</TableCell>
                      <TableCell>
                        {h.slaBreach ? (
                          <Badge variant="destructive" className="gap-1">
                            <Clock className="h-3 w-3" /> breach
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/15">ok</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cheapest mixed plan: reserved base + on-demand peak</CardTitle>
              <CardDescription>
                We searched every combination of reserved instances (40% discount, billed all 720 hours) topped up with
                on-demand instances for peaks. The cheapest uses{' '}
                <span className="font-semibold text-cyan-300">{mixed.reservedCount} reserved</span> + on-demand for spikes, costing{' '}
                <span className="font-semibold text-cyan-300">{formatINR(mixed.totalMonthly)}</span> per month
                {' '}({formatINR(mixed.reservedMonthly)} reserved + {formatINR(mixed.onDemandMonthly)} on-demand).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MixedPlanChart perHour={mixed.perHour} />
            </CardContent>
          </Card>
        </div>
      )}

      {!scaling && (
        <Card className="border-dashed">
          <CardContent className="p-10 text-center text-muted-foreground">
            Enter a workload above and press <span className="font-medium text-foreground">Calculate Recommendation</span> to run the simulator.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

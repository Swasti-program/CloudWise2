'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader, StatCard } from '@/components/cloudwise/stat-card';
import { PlanCostBarChart } from '@/components/cloudwise/charts';
import { useCloudWise } from '@/lib/store';
import { EstimateResult, estimate, formatINR } from '@/lib/cloudwise/cost';
import { recommend } from '@/lib/cloudwise/recommend';
import { CheckCircle2, Coins, FileDown, Layers, Users } from 'lucide-react';

export default function ScenarioPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { getScenario, loaded } = useCloudWise();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const scenario = mounted && loaded ? getScenario(params.id) : undefined;

  if (!mounted || !loaded) {
    return <Card className="animate-pulse"><CardContent className="p-10 text-center text-muted-foreground">Loading scenario…</CardContent></Card>;
  }

  if (!scenario) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          Scenario not found in this browser. It may have been saved on another device or deleted.
        </div>
        <Button variant="outline" onClick={() => router.push('/scenarios')} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
          Back to Saved Scenarios
        </Button>
      </div>
    );
  }

  const est: EstimateResult = estimate(scenario.input);
  const rec = recommend(scenario.input);

  return (
    <div className="space-y-8" id="scenario-report">
      <PageHeader
        title={scenario.name}
        description={`Saved ${new Date(scenario.createdAt).toLocaleString('en-IN')} · share this page's URL to open the same scenario here.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Cheapest Monthly Cost" value={formatINR(est.cheapest.total)} icon={Coins} hint={est.cheapest.label} accent="cyan" />
        <StatCard title="Monthly Savings" value={formatINR(est.savingsVsWorst)} icon={CheckCircle2} hint="vs the priciest plan" accent="green" />
        <StatCard title="Service / Deployment" value={`${rec.serviceModel} · ${rec.deploymentModel}`} icon={Layers} hint="Rule-based recommendation" accent="blue" />
        <StatCard title="Users" value={scenario.input.numUsers.toLocaleString('en-IN')} icon={Users} hint={`${scenario.input.storageGb} GB storage · ${scenario.input.transferGb} GB transfer`} accent="amber" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cost comparison for this scenario</CardTitle>
          <CardDescription>All five plans from the ABES Cloud rate card.</CardDescription>
        </CardHeader>
        <CardContent>
          <PlanCostBarChart plans={est.plans} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recommendation reasons</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {rec.reasons.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" /> {r}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Button variant="outline" className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10" onClick={() => window.print()}>
        <FileDown className="mr-2 h-4 w-4" /> Export as PDF (use your browser&apos;s Print → Save as PDF)
      </Button>
    </div>
  );
}

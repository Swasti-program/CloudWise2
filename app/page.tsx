'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/cloudwise/stat-card';
import { PlanCostBarChart, TrafficInstancesChart } from '@/components/cloudwise/charts';
import { useCloudWise } from '@/lib/store';
import { estimate, formatINR } from '@/lib/cloudwise/cost';
import { recommend } from '@/lib/cloudwise/recommend';
import { simulateScaling } from '@/lib/cloudwise/scaling';
import { ArrowRight, Coins, Cloud, Layers, PiggyBank, Plus, Users } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { draft, scenarios, loaded } = useCloudWise();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const est = estimate(draft.input);
  const rec = recommend(draft.input);
  const scaling = simulateScaling(draft.input.traffic, 'medium');

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome to <span className="text-gradient">CloudWise</span>
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          AI-powered cloud service model and cost advisor for startups. Enter a workload once and get exact monthly costs,
          a recommended architecture, and proof that elastic scaling beats fixed provisioning — all from the ABES Cloud rate card.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Estimated Monthly Savings" value={formatINR(est.savingsVsWorst)} icon={PiggyBank} hint="Cheapest plan vs priciest plan" accent="green" />
        <StatCard title="Recommended Service Model" value={rec.serviceModel} icon={Layers} hint="Based on your current draft workload" accent="cyan" />
        <StatCard title="Recommended Deployment" value={rec.deploymentModel} icon={Cloud} hint="Public, Private, Hybrid or Community" accent="blue" />
        <StatCard title="Estimated Monthly Cost" value={formatINR(est.cheapest.total)} icon={Coins} hint={est.cheapest.label} accent="cyan" />
        <StatCard title="Number of Users" value={draft.input.numUsers.toLocaleString('en-IN')} icon={Users} hint={`${draft.input.storageGb} GB storage · ${draft.input.transferGb} GB transfer`} accent="amber" />
        <StatCard title="Scaling Saves" value={formatINR(scaling.moneySaved)} icon={PiggyBank} hint={`vs fixed peak · ${scaling.slaBreachHours} SLA breach hrs`} accent="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Cloud workload overview</CardTitle>
            <CardDescription>
              Your current draft: {draft.input.numUsers.toLocaleString('en-IN')} users, peak {est.peakRps} req/s, cost across all five plans.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PlanCostBarChart plans={est.plans} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Why {rec.serviceModel}?</CardTitle>
            <CardDescription>Top reasons from the recommendation engine.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-relaxed">
              {rec.reasons.slice(0, 3).map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span className="text-muted-foreground">{r}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" size="sm" onClick={() => router.push('/how-we-decide')} className="mt-4 border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
              See all rules <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Quick access to saved scenarios</CardTitle>
            <CardDescription>Your most recent saved workloads in this browser.</CardDescription>
          </div>
          <Button size="sm" onClick={() => router.push('/calculator')} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90">
            <Plus className="mr-1 h-4 w-4" /> New
          </Button>
        </CardHeader>
        <CardContent>
          {mounted && loaded && scenarios.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No saved scenarios yet — run the{' '}
              <Link href="/calculator" className="text-cyan-300 underline-offset-4 hover:underline">
                workload calculator
              </Link>{' '}
              and save your first one.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {scenarios.slice(0, 4).map((s) => {
              const sRec = recommend(s.input);
              return (
                <button
                  key={s.id}
                  onClick={() => router.push(`/scenario/${s.id}`)}
                  className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/30 px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-cyan-400/40"
                >
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.input.numUsers.toLocaleString('en-IN')} users · from {formatINR(estimate(s.input).cheapest.total)}/mo
                    </p>
                  </div>
                  <Badge className="bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/15">{sRec.serviceModel}</Badge>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Elastic scaling preview</CardTitle>
          <CardDescription>Dynamic instance count for your draft workload — see the simulator for full detail.</CardDescription>
        </CardHeader>
        <CardContent>
          <TrafficInstancesChart hours={scaling.hours} />
        </CardContent>
      </Card>
    </div>
  );
}

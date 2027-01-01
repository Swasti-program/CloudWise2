'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkloadForm } from '@/components/cloudwise/workload-form';
import { PlanCostBarChart, PlanTotalPie } from '@/components/cloudwise/charts';
import { StatCard, PageHeader } from '@/components/cloudwise/stat-card';
import { WorkloadInput } from '@/lib/cloudwise/config';
import { EstimateResult, formatINR } from '@/lib/cloudwise/cost';
import { Recommendation } from '@/lib/cloudwise/recommend';
import { useCloudWise } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { Calculator, CheckCircle2, Cloud, Coins, Layers, TrendingUp } from 'lucide-react';

export default function CalculatorPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { draft, setName, saveScenario: saveToStore } = useCloudWise();
  const [result, setResult] = useState<(EstimateResult & { recommendation: Recommendation }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function calculate(input: WorkloadInput) {
    setLoading(true);
    setError(null);
    setSavedId(null);
    try {
      const res = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Estimate failed');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong calculating your estimate.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  function saveCurrentScenario() {
    if (!result) return;
    const name = draft.name.trim() || 'Untitled Scenario';
    const saved = saveToStore(name, result.input);
    setSavedId(saved.id);
    toast({ title: 'Scenario saved', description: 'Open it any time from Saved Scenarios.' });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Workload Calculator"
        description="Describe your workload, pick or edit a 24-hour traffic pattern, and get exact costs for every cloud service model from the ABES Cloud rate card."
      />

      <WorkloadForm onCalculated={calculate} />

      {loading && (
        <Card className="animate-pulse border-border/60">
          <CardContent className="p-10 text-center text-muted-foreground">Crunching the rate card…</CardContent>
        </Card>
      )}

      {error && !loading && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>
      )}

      {result && !loading && (
        <div className="animate-fade-up space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Estimated Monthly Cost" value={formatINR(result.cheapest.total)} icon={Coins} hint={`Cheapest: ${result.cheapest.label}`} accent="cyan" />
            <StatCard title="Monthly Savings" value={formatINR(result.savingsVsWorst)} icon={TrendingUp} hint="vs the most expensive plan" accent="green" />
            <StatCard title="Recommended Service Model" value={result.recommendation.serviceModel} icon={Layers} hint={`Deployment: ${result.recommendation.deploymentModel}`} accent="blue" />
            <StatCard title="Peak Traffic" value={`${result.peakRps} req/s`} icon={Calculator} hint="Highest hourly load" accent="amber" />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-base">Monthly Cost Breakdown by Plan</CardTitle>
                <CardDescription>Compute, storage and data transfer for every option.</CardDescription>
              </CardHeader>
              <CardContent>
                <PlanCostBarChart plans={result.plans} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Total Cost Share</CardTitle>
                <CardDescription>Which option is cheapest overall?</CardDescription>
              </CardHeader>
              <CardContent>
                <PlanTotalPie plans={result.plans} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Exact Rate-Card Numbers</CardTitle>
              <CardDescription>Every value below is calculated from the ABES Cloud rate card — nothing is estimated.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="pb-3 pr-4">Plan</th>
                    <th className="pb-3 pr-4 text-right">Compute</th>
                    <th className="pb-3 pr-4 text-right">Storage</th>
                    <th className="pb-3 pr-4 text-right">Transfer</th>
                    <th className="pb-3 pr-4 text-right">Total / month</th>
                  </tr>
                </thead>
                <tbody>
                  {result.plans.map((p) => (
                    <tr key={p.key} className="border-b border-border/50 transition-colors hover:bg-secondary/40">
                      <td className="py-3 pr-4">
                        <p className="font-medium">{p.label}</p>
                        <p className="text-xs text-muted-foreground">{p.notes}</p>
                      </td>
                      <td className="py-3 pr-4 text-right">{formatINR(p.compute)}</td>
                      <td className="py-3 pr-4 text-right">{formatINR(p.storage)}</td>
                      <td className="py-3 pr-4 text-right">{formatINR(p.transfer)}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-cyan-300">{formatINR(p.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card className="border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-blue-600/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-5 w-5 text-cyan-400" /> Save this scenario
              </CardTitle>
              <CardDescription>Saved scenarios get a shareable link and can be compared side by side.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Input value={draft.name} onChange={(e) => setName(e.target.value)} placeholder="Scenario name" className="sm:max-w-xs" />
              <Button onClick={saveCurrentScenario} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90">
                {savedId ? 'Saved ✓' : 'Save scenario'}
              </Button>
              {savedId && (
                <Button variant="outline" onClick={() => router.push(`/scenario/${savedId}`)} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
                  Open scenario page
                </Button>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => router.push('/recommendations')} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
              <Cloud className="mr-2 h-4 w-4" /> See full recommendation details
            </Button>
            <Button variant="outline" onClick={() => router.push('/cost-comparison')} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
              Open full cost comparison
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

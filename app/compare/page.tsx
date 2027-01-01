'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/cloudwise/stat-card';
import { SavedScenario, useCloudWise } from '@/lib/store';
import { EstimateResult, estimate, formatINR } from '@/lib/cloudwise/cost';
import { recommend } from '@/lib/cloudwise/recommend';

type Loaded = { scenario: SavedScenario; est: EstimateResult };

function PlanRows({ a, b }: { a: Loaded; b: Loaded }) {
  return (
    <>
      {a.est.plans.map((pa) => {
        const pb = b.est.plans.find((p) => p.key === pa.key)!;
        const diff = pb.total - pa.total;
        return (
          <tr key={pa.key} className="border-b border-border/50 hover:bg-secondary/40">
            <td className="py-3 pr-4 font-medium">{pa.label}</td>
            <td className="py-3 pr-4 text-right">{formatINR(pa.total)}</td>
            <td className="py-3 pr-4 text-right">{formatINR(pb.total)}</td>
            <td className={`py-3 pr-4 text-right font-semibold ${diff === 0 ? 'text-muted-foreground' : diff > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {diff === 0 ? '—' : `${diff > 0 ? '+' : '−'}${formatINR(Math.abs(diff))}`}
            </td>
          </tr>
        );
      })}
    </>
  );
}

export default function ComparePage() {
  const router = useRouter();
  const search = useSearchParams();
  const { scenarios, getScenario, loaded } = useCloudWise();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const aId = search.get('a') || '';
  const bId = search.get('b') || '';

  function load(id: string): Loaded | null {
    const s = getScenario(id);
    return s ? { scenario: s, est: estimate(s.input) } : null;
  }

  const a = aId ? load(aId) : null;
  const b = bId ? load(bId) : null;

  function pick(slot: 'a' | 'b', id: string) {
    const na = slot === 'a' ? id : aId;
    const nb = slot === 'b' ? id : bId;
    router.push(`/compare?a=${na}&b=${nb}`);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Scenario Comparison"
        description="Pick any two saved scenarios and compare their recommended plans and exact monthly costs side by side."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {(['a', 'b'] as const).map((slot) => (
          <Card key={slot}>
            <CardHeader>
              <CardTitle className="text-base capitalize">Scenario {slot.toUpperCase()}</CardTitle>
              <CardDescription>Choose a saved scenario</CardDescription>
            </CardHeader>
            <CardContent>
              <select
                value={slot === 'a' ? aId : bId}
                onChange={(e) => pick(slot, e.target.value)}
                className="w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">— select —</option>
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>
        ))}
      </div>

      {mounted && loaded && a && b && (
        <Card className="animate-fade-up">
          <CardHeader>
            <CardTitle className="text-base">Side by side</CardTitle>
            <CardDescription>
              <span className="font-medium text-foreground">{a.scenario.name}</span> vs <span className="font-medium text-foreground">{b.scenario.name}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {[a, b].map((l, i) => {
                const rec = recommend(l.scenario.input);
                return (
                  <div key={i} className="rounded-xl border border-border/60 bg-secondary/30 p-4">
                    <p className="font-semibold">{l.scenario.name}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge className="bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/15">{rec.serviceModel}</Badge>
                      <Badge className="bg-blue-500/15 text-blue-300 hover:bg-blue-500/15">{rec.deploymentModel}</Badge>
                    </div>
                    <dl className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <div className="flex justify-between"><dt>Users</dt><dd className="text-foreground">{l.scenario.input.numUsers.toLocaleString('en-IN')}</dd></div>
                      <div className="flex justify-between"><dt>Storage</dt><dd className="text-foreground">{l.scenario.input.storageGb.toLocaleString('en-IN')} GB</dd></div>
                      <div className="flex justify-between"><dt>Transfer out</dt><dd className="text-foreground">{l.scenario.input.transferGb.toLocaleString('en-IN')} GB</dd></div>
                      <div className="flex justify-between"><dt>Peak traffic</dt><dd className="text-foreground">{Math.max(...l.scenario.input.traffic)} req/s</dd></div>
                      <div className="flex justify-between border-t border-border/60 pt-1 font-semibold"><dt>Cheapest monthly</dt><dd className="text-cyan-300">{formatINR(l.est.cheapest.total)}</dd></div>
                    </dl>
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="pb-3 pr-4">Plan</th>
                    <th className="pb-3 pr-4 text-right">{a.scenario.name}</th>
                    <th className="pb-3 pr-4 text-right">{b.scenario.name}</th>
                    <th className="pb-3 pr-4 text-right">Difference</th>
                  </tr>
                </thead>
                <tbody>
                  <PlanRows a={a} b={b} />
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {mounted && loaded && (!a || !b) && (
        <Card className="border-dashed">
          <CardContent className="p-10 text-center text-muted-foreground">
            {scenarios.length === 0
              ? 'No saved scenarios yet — save one from the calculator first.'
              : 'Select two saved scenarios above to compare them.'}
          </CardContent>
        </Card>
      )}

      <Button variant="outline" onClick={() => router.push('/scenarios')} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
        Manage saved scenarios
      </Button>
    </div>
  );
}

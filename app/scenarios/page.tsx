'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/cloudwise/stat-card';
import { SavedScenario, useCloudWise } from '@/lib/store';
import { estimate, formatINR } from '@/lib/cloudwise/cost';
import { recommend } from '@/lib/cloudwise/recommend';
import { GitCompare, Link2, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ScenariosPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { scenarios, deleteScenario, loaded } = useCloudWise();
  const [selected, setSelected] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 2 ? [...s, id] : [s[1], id]));
  }

  function copyLink(id: string) {
    navigator.clipboard.writeText(`${window.location.origin}/scenario/${id}`);
    toast({ title: 'Shareable link copied' });
  }

  function remove(id: string) {
    deleteScenario(id);
    setSelected((s) => s.filter((x) => x !== id));
    toast({ title: 'Scenario deleted' });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Saved Scenarios"
        description="Scenarios are saved in this browser (localStorage). Open one through its shareable link or pick two to compare."
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => router.push('/calculator')} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90">
          <Plus className="mr-2 h-4 w-4" /> New workload
        </Button>
        <Button
          variant="outline"
          disabled={selected.length !== 2}
          onClick={() => router.push(`/compare?a=${selected[0]}&b=${selected[1]}`)}
          className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10 disabled:opacity-40"
        >
          <GitCompare className="mr-2 h-4 w-4" />
          Compare selected {selected.length > 0 && `(${selected.length}/2)`}
        </Button>
      </div>

      {mounted && loaded && scenarios.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-10 text-center text-muted-foreground">
            No saved scenarios yet. Run the calculator and press <span className="font-medium text-foreground">Save scenario</span>.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {scenarios.map((s: SavedScenario) => {
          const est = estimate(s.input);
          const rec = recommend(s.input);
          const isSelected = selected.includes(s.id);
          return (
            <Card
              key={s.id}
              className={`cursor-pointer border-border/60 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10 ${isSelected ? 'ring-2 ring-cyan-400/60' : ''}`}
              onClick={() => toggle(s.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-snug">{s.name}</CardTitle>
                  <Badge className="shrink-0 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/15">{rec.serviceModel}</Badge>
                </div>
                <CardDescription>{new Date(s.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-md bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Users</p>
                    <p className="font-semibold">{s.input.numUsers.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="rounded-md bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Storage</p>
                    <p className="font-semibold">{s.input.storageGb.toLocaleString('en-IN')} GB</p>
                  </div>
                  <div className="rounded-md bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Peak</p>
                    <p className="font-semibold">{Math.max(...s.input.traffic)} rps</p>
                  </div>
                </div>
                <p className="text-sm">
                  From <span className="font-bold text-cyan-300">{formatINR(est.cheapest.total)}</span>/mo · {rec.deploymentModel}
                </p>
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button size="sm" variant="outline" className="h-8 flex-1 border-border text-xs" onClick={() => router.push(`/scenario/${s.id}`)}>
                    Open
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 flex-1 border-border text-xs" onClick={() => copyLink(s.id)}>
                    <Link2 className="mr-1 h-3.5 w-3.5" /> Link
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/10" onClick={() => remove(s.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

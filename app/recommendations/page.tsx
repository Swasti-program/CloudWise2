'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkloadForm } from '@/components/cloudwise/workload-form';
import { PageHeader } from '@/components/cloudwise/stat-card';
import { WorkloadInput } from '@/lib/cloudwise/config';
import { recommend } from '@/lib/cloudwise/recommend';
import { CheckCircle2, Cloud, Server, Sparkles } from 'lucide-react';

const SERVICE_DETAILS: Record<string, string> = {
  IaaS: 'Infrastructure as a Service — you rent virtual machines and control everything above the hardware: OS, runtime, application. Most flexible, you patch and scale it yourself.',
  PaaS: 'Platform as a Service — you bring your code, the cloud manages the OS, runtime, patching and scaling. Faster to ship, less control than IaaS.',
  SaaS: 'Software as a Service — a finished application you log into and use. Zero servers, priced per user per month, capacity handled entirely by the vendor.',
};

const DEPLOYMENT_DETAILS: Record<string, string> = {
  Public: 'Runs entirely on the shared public cloud. Cheapest and most elastic; the right default when data can live anywhere.',
  Private: 'Dedicated infrastructure for your organisation alone. Required when data must never leave campus.',
  Hybrid: 'A mix — sensitive parts stay on campus, elastic public-facing parts run in the public cloud. Best of both worlds.',
  Community: 'Infrastructure shared between organisations with common requirements (e.g. several colleges), splitting cost while keeping control.',
};

export default function RecommendationsPage() {
  const [rec, setRec] = useState<ReturnType<typeof recommend> | null>(null);
  const [input, setInput] = useState<WorkloadInput | null>(null);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Cloud Recommendations"
        description="Get a service model (IaaS, PaaS, SaaS) and deployment model (Public, Private, Hybrid, Community) recommendation with clear, auditable reasons."
      />

      <WorkloadForm
        onCalculated={(inp) => {
          setInput(inp);
          setRec(recommend(inp));
        }}
      />

      {rec && input && (
        <div className="animate-fade-up grid gap-6 lg:grid-cols-2">
          <Card className="border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-blue-600/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Cloud className="h-5 w-5 text-cyan-400" /> Recommended Service Model
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-3xl font-bold text-gradient">{rec.serviceModel}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{SERVICE_DETAILS[rec.serviceModel]}</p>
            </CardContent>
          </Card>

          <Card className="border-blue-500/25 bg-gradient-to-br from-blue-500/10 to-cyan-600/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Server className="h-5 w-5 text-blue-400" /> Recommended Deployment Model
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-3xl font-bold text-gradient">{rec.deploymentModel}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{DEPLOYMENT_DETAILS[rec.deploymentModel]}</p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-5 w-5 text-cyan-400" /> Why we recommended this
              </CardTitle>
              <CardDescription>Every reason is derived from your workload answers — no black box.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {rec.reasons.map((r, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Workload summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-xs text-muted-foreground">Users</p>
                <p className="font-semibold">{input.numUsers.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-xs text-muted-foreground">Storage</p>
                <p className="font-semibold">{input.storageGb.toLocaleString('en-IN')} GB</p>
              </div>
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-xs text-muted-foreground">Transfer out</p>
                <p className="font-semibold">{input.transferGb.toLocaleString('en-IN')} GB</p>
              </div>
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-xs text-muted-foreground">Peak traffic</p>
                <p className="font-semibold">{Math.max(...input.traffic)} req/s</p>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Button variant="outline" className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10" onClick={() => window.location.href = '/cost-comparison'}>
              See what this workload costs on each model
            </Button>
          </div>
        </div>
      )}

      {!rec && (
        <Card className="border-dashed">
          <CardContent className="p-10 text-center text-muted-foreground">
            Fill in the workload form above and press <span className="font-medium text-foreground">Calculate Recommendation</span> to see the advised service and deployment models.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

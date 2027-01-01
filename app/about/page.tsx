'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/cloudwise/stat-card';
import { Button } from '@/components/ui/button';
import { Cloud, Code2, Cpu, Database, Layers, LineChart } from 'lucide-react';

const STACK = [
  { icon: Code2, title: 'Next.js + React', body: 'Pages and API routes live in one app. The /api/estimate route does all server-side number crunching.' },
  { icon: Layers, title: 'Tailwind CSS + shadcn/ui', body: 'Dark navy theme with cyan-blue gradients, rounded cards and a responsive sidebar layout.' },
  { icon: LineChart, title: 'Recharts', body: 'Every chart is drawn from calculated data — cost breakdowns, scaling simulations and the break-even curve.' },
  { icon: Database, title: 'Browser localStorage', body: 'Saved scenarios are stored in your browser, so the app runs with zero configuration and no external database.' },
];

export default function AboutPage() {
  const router = useRouter();
  return (
    <div className="space-y-8">
      <PageHeader
        title="About Project"
        description="CloudWise — AI-Powered Cloud Service Model and Cost Advisor. Built for the ABES Engineering College Cloud Hackathon 2026, Problem 2."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">The problem</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Startups waste money picking the wrong cloud service model. A two-person startup that buys an on-premise server
            pays for idle hardware; an enterprise that runs everything on SaaS can pay per-user prices for workloads that
            would cost pennies on reserved VMs.
          </p>
          <p>
            CloudWise takes a simple workload description — users, storage, data transfer, OS control, campus restrictions and a
            24-hour traffic pattern — and answers three questions with exact numbers: which service model fits, which
            deployment model fits, and what each option really costs per month.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {STACK.map((s) => (
          <Card key={s.title}>
            <CardContent className="flex gap-4 p-5">
              <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/5 p-2.5 text-cyan-400 shadow-lg shadow-cyan-500/10">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">For the judges</CardTitle>
          <CardDescription>Quick demo path</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>1. Open the Workload Calculator, pick the College ERP template, press Calculate Recommendation.</p>
          <p>2. Save the scenario, then run the Elastic Scaling Simulator to show over-provisioning waste and SLA breach hours.</p>
          <p>3. Open Saved Scenarios, pick two, and compare them side by side.</p>
          <p>4. Show /health — the REST endpoint that reports the roll number, problem number 2 and the git commit hash.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => router.push('/calculator')} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90">
              <Cloud className="mr-2 h-4 w-4" /> Start the demo
            </Button>
            <Button variant="outline" onClick={() => router.push('/how-we-decide')} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10">
              <Cpu className="mr-2 h-4 w-4" /> Read the decision rules
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

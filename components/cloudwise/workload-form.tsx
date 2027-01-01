'use client';

import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TRAFFIC_TEMPLATES, WorkloadInput, WORKLOAD_LIMITS } from '@/lib/cloudwise/config';
import { useCloudWise } from '@/lib/store';
import { cn } from '@/lib/utils';

function YesNoSwitch({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border/60 bg-secondary/30 px-4 py-3">
      <div>
        <Label className="text-sm font-medium">{label}</Label>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className={cn('text-xs font-medium', !value ? 'text-cyan-300' : 'text-muted-foreground')}>No</span>
        <Switch checked={value} onCheckedChange={onChange} />
        <span className={cn('text-xs font-medium', value ? 'text-cyan-300' : 'text-muted-foreground')}>Yes</span>
      </div>
    </div>
  );
}

export function WorkloadForm({ onCalculated }: { onCalculated?: (input: WorkloadInput) => void }) {
  const { draft, setInput } = useCloudWise();
  const { input } = draft;
  const [templateKey, setTemplateKey] = useState<string>('collegeErp');
  const [errors, setErrors] = useState<string[]>([]);

  const peakRps = useMemo(() => Math.max(...input.traffic), [input.traffic]);

  function applyTemplate(key: string) {
    setTemplateKey(key);
    setInput({ ...input, traffic: [...TRAFFIC_TEMPLATES[key].traffic] });
  }

  function setHour(idx: number, raw: string) {
    const v = raw === '' ? 0 : Number(raw);
    const traffic = [...input.traffic];
    traffic[idx] = Number.isFinite(v) ? Math.max(0, Math.min(WORKLOAD_LIMITS.trafficValue.max, v)) : 0;
    setInput({ ...input, traffic });
    setTemplateKey('custom');
  }

  function handleCalculate() {
    const errs: string[] = [];
    if (!Number.isInteger(input.numUsers) || input.numUsers < WORKLOAD_LIMITS.numUsers.min || input.numUsers > WORKLOAD_LIMITS.numUsers.max)
      errs.push(`Number of users must be a whole number between ${WORKLOAD_LIMITS.numUsers.min} and ${WORKLOAD_LIMITS.numUsers.max}.`);
    if (!Number.isFinite(input.storageGb) || input.storageGb < 0) errs.push('Storage must be 0 GB or more.');
    if (!Number.isFinite(input.transferGb) || input.transferGb < 0) errs.push('Data transfer must be 0 GB or more.');
    if (input.traffic.some((t) => !Number.isFinite(t) || t < 0)) errs.push('All 24 hourly traffic values must be non-negative numbers.');
    setErrors(errs);
    if (errs.length === 0) onCalculated?.(input);
  }

  return (
    <div className="space-y-6">
      {errors.length > 0 && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {errors.map((e, i) => (
            <p key={i}>{e}</p>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workload Details</CardTitle>
          <CardDescription>Tell us what you run and we will cost it on every cloud service model.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="users">Number of users</Label>
              <Input
                id="users"
                type="number"
                min={WORKLOAD_LIMITS.numUsers.min}
                max={WORKLOAD_LIMITS.numUsers.max}
                value={input.numUsers}
                onChange={(e) => setInput({ ...input, numUsers: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="storage">Storage required (GB)</Label>
              <Input
                id="storage"
                type="number"
                min={0}
                value={input.storageGb}
                onChange={(e) => setInput({ ...input, storageGb: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="transfer">Data transfer out (GB / month)</Label>
              <Input
                id="transfer"
                type="number"
                min={0}
                value={input.transferGb}
                onChange={(e) => setInput({ ...input, transferGb: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground">Peak traffic right now: {peakRps} requests/second</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <YesNoSwitch label="OS-level control required?" hint="Root access to configure the OS yourself" value={input.osControl} onChange={(v) => setInput({ ...input, osControl: v })} />
            <YesNoSwitch label="Data must stay on campus?" hint="Sensitive data cannot leave your premises" value={input.campusOnly} onChange={(v) => setInput({ ...input, campusOnly: v })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">24-Hour Traffic Pattern</CardTitle>
          <CardDescription>Pick a template or enter your own hourly values (requests per second).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {Object.entries(TRAFFIC_TEMPLATES).map(([key, t]) => (
              <button
                key={key}
                onClick={() => applyTemplate(key)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all',
                  templateKey === key
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-300 shadow-sm'
                    : 'border-border bg-secondary/40 text-muted-foreground hover:border-cyan-400/40 hover:text-foreground'
                )}
                title={t.description}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {input.traffic.map((v, i) => (
              <div key={i} className="space-y-1">
                <Label className="block text-center text-[10px] uppercase tracking-wide text-muted-foreground">{i}:00</Label>
                <Input
                  type="number"
                  min={0}
                  value={v}
                  onChange={(e) => setHour(i, e.target.value)}
                  className="h-9 px-2 text-center text-sm"
                  aria-label={`Traffic at hour ${i}`}
                />
              </div>
            ))}
          </div>

          <Button
            onClick={handleCalculate}
            size="lg"
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 transition-all hover:opacity-90 hover:shadow-cyan-500/30 sm:w-auto"
          >
            Calculate Recommendation
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

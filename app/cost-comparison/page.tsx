'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WorkloadForm } from '@/components/cloudwise/workload-form';
import { PageHeader } from '@/components/cloudwise/stat-card';
import { PlanCostBarChart, BreakEvenChart } from '@/components/cloudwise/charts';
import { WorkloadInput } from '@/lib/cloudwise/config';
import { EstimateResult, estimate, cheapestPlan, formatINR } from '@/lib/cloudwise/cost';
import { breakEvenChart, breakEvenMonth } from '@/lib/cloudwise/scaling';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export default function CostComparisonPage() {
  const [result, setResult] = useState<EstimateResult | null>(null);

  const breakEven = useMemo(() => {
    if (!result) return null;
    const cloudMonthly = cheapestPlan(result.plans).total;
    return {
      monthly: cloudMonthly,
      points: breakEvenChart(cloudMonthly),
      month: breakEvenMonth(cloudMonthly),
    };
  }, [result]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Cost Comparison"
        description="Every plan from the ABES Cloud rate card side by side, plus the on-premise break-even analysis. All numbers are exact — nothing is randomised."
      />

      <WorkloadForm onCalculated={(input) => setResult(estimate(input))} />
      {result && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly cost by plan</CardTitle>
              <CardDescription>Stacked compute, storage and data transfer components.</CardDescription>
            </CardHeader>
            <CardContent>
              <PlanCostBarChart plans={result.plans} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Full breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plan</TableHead>
                    <TableHead className="text-right">Compute</TableHead>
                    <TableHead className="text-right">Storage</TableHead>
                    <TableHead className="text-right">Transfer</TableHead>
                    <TableHead className="text-right">Total / month</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.plans.map((p) => (
                    <TableRow key={p.key}>
                      <TableCell>
                        <p className="font-medium">{p.label}</p>
                        <p className="text-xs text-muted-foreground">{p.notes}</p>
                      </TableCell>
                      <TableCell className="text-right">{formatINR(p.compute)}</TableCell>
                      <TableCell className="text-right">{formatINR(p.storage)}</TableCell>
                      <TableCell className="text-right">{formatINR(p.transfer)}</TableCell>
                      <TableCell className="text-right font-semibold text-cyan-300">{formatINR(p.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <p className="mt-4 text-sm text-muted-foreground">
                Cheapest option:{' '}
                <Badge className="bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/15">{result.cheapest.label}</Badge> at{' '}
                <span className="font-semibold text-foreground">{formatINR(result.cheapest.total)}</span> per month — saving{' '}
                {formatINR(result.savingsVsWorst)} against the most expensive plan.
              </p>
            </CardContent>
          </Card>

          {breakEven && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">On-premise break-even</CardTitle>
                <CardDescription>
                  When does buying your own server become cheaper than the cheapest cloud plan?
                  {breakEven.month
                    ? ` At ${formatINR(breakEven.monthly)}/month on cloud, on-premise pays off at month ${breakEven.month}.`
                    : ' The cloud plan is so cheap that on-premise never catches up.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BreakEvenChart points={breakEven.points} />
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!result && (
        <Card className="border-dashed">
          <CardContent className="p-10 text-center text-muted-foreground">
            Enter a workload above to see the comparison. Try the traffic templates to compare a steady workload against a spiky one.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  accent = 'cyan',
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  hint?: string;
  accent?: 'cyan' | 'blue' | 'green' | 'amber' | 'rose';
}) {
  const accents: Record<string, string> = {
    cyan: 'from-cyan-500/20 to-cyan-500/5 text-cyan-400 shadow-cyan-500/10',
    blue: 'from-blue-500/20 to-blue-500/5 text-blue-400 shadow-blue-500/10',
    green: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400 shadow-emerald-500/10',
    amber: 'from-amber-500/20 to-amber-500/5 text-amber-400 shadow-amber-500/10',
    rose: 'from-rose-500/20 to-rose-500/5 text-rose-400 shadow-rose-500/10',
  };

  return (
    <Card className="group border-border/60 bg-card/70 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10">
      <CardContent className="flex items-start gap-4 p-5">
        <div className={cn('rounded-xl bg-gradient-to-br p-2.5 shadow-lg transition-transform group-hover:scale-105', accents[accent])}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
          <p className="mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl">{value}</p>
          {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        <span className="text-gradient">{title}</span>
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
    </div>
  );
}

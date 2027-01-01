'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Cloud,
  Code2,
  DollarSign,
  GitCompare,
  Info,
  LayoutDashboard,
  Save,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/calculator', label: 'Workload Calculator', icon: DollarSign },
  { href: '/recommendations', label: 'Cloud Recommendations', icon: Cloud },
  { href: '/cost-comparison', label: 'Cost Comparison', icon: Scale },
  { href: '/scaling-simulator', label: 'Elastic Scaling Simulator', icon: TrendingUp },
  { href: '/scenarios', label: 'Saved Scenarios', icon: Save },
  { href: '/compare', label: 'Scenario Comparison', icon: GitCompare },
  { href: '/how-we-decide', label: 'How We Decide', icon: BookOpen },
  { href: '/about', label: 'About Project', icon: Info },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-card/80 backdrop-blur lg:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/25">
          <Cloud className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-gradient">CloudWise</span>
          <p className="text-[11px] leading-tight text-muted-foreground">AI Cloud Cost Advisor</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-300 shadow-sm'
                  : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
              )}
            >
              <item.icon
                className={cn(
                  'h-4.5 w-4.5 h-[18px] w-[18px] transition-transform group-hover:scale-110',
                  active ? 'text-cyan-400' : ''
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-secondary/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Code2 className="h-3.5 w-3.5 text-cyan-400" /> ABES Cloud Hackathon 2026
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">Problem 2 · Cloud Service Model &amp; Cost Advisor</p>
        </div>
      </div>
    </aside>
  );
}

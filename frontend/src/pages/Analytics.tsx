import { useQuery } from '@tanstack/react-query';
import { getInsights, getSummary } from '../api/queries';
import { Card } from '../components/ui/Card';

export function Analytics() {
  const { data: summary } = useQuery({ queryKey: ['summary'], queryFn: getSummary });
  const { data: insights } = useQuery({ queryKey: ['insights'], queryFn: getInsights });
  return <div className="grid gap-4 lg:grid-cols-2"><Card><h2 className="mb-3 font-semibold">Inventory Health</h2><p className="text-4xl font-semibold text-primary">{insights?.inventory_health_score ?? 0}%</p><div className="mt-4 space-y-2">{insights?.restocking_suggestions.map((item) => <p key={item} className="rounded-md border border-border p-3 text-sm">{item}</p>)}</div></Card><Card><h2 className="mb-3 font-semibold">Revenue Snapshot</h2><p className="text-4xl font-semibold">${(summary?.revenue ?? 0).toFixed(2)}</p><p className="mt-2 text-sm text-zinc-500">{summary?.total_orders ?? 0} total orders tracked</p></Card></div>;
}

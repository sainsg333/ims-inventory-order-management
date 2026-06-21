import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Boxes, DollarSign, ShoppingCart, Users } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getSummary } from '../api/queries';
import { Card } from '../components/ui/Card';

export function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['summary'], queryFn: getSummary });
  if (isLoading) return <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />)}</div>;
  const metrics = [
    ['Products', data?.total_products ?? 0, Boxes],
    ['Customers', data?.total_customers ?? 0, Users],
    ['Orders', data?.total_orders ?? 0, ShoppingCart],
    ['Revenue', `$${(data?.revenue ?? 0).toFixed(2)}`, DollarSign],
  ] as const;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {metrics.map(([label, value, Icon]) => <Card key={label}><div className="flex items-center justify-between"><div><p className="text-sm text-zinc-500">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div><Icon className="text-primary" /></div></Card>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2"><h2 className="mb-4 font-semibold">Top Products</h2><div className="h-72"><ResponsiveContainer><BarChart data={data?.top_products ?? []}><XAxis dataKey="name" hide /><YAxis /><Tooltip /><Bar dataKey="units" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
        <Card><div className="mb-4 flex items-center gap-2"><AlertTriangle className="text-amber-500" size={20} /><h2 className="font-semibold">Low Stock</h2></div><div className="space-y-3">{data?.low_stock_products.length ? data.low_stock_products.map((p) => <div key={p.id} className="rounded-md border border-border p-3"><p className="font-medium">{p.name}</p><p className="text-sm text-zinc-500">{p.sku} · {p.quantity_in_stock} left</p></div>) : <p className="text-sm text-zinc-500">No low stock products.</p>}</div></Card>
      </div>
    </div>
  );
}

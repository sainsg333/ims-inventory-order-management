import { ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';

export function SettingsPage() {
  return <div className="grid gap-4 lg:grid-cols-2"><Card><div className="flex items-center gap-3"><ShieldCheck className="text-primary" /><div><h2 className="font-semibold">Security Controls</h2><p className="text-sm text-zinc-500">JWT, RBAC, CSP, request limits, rate limiting, CORS, and audit ledger are enabled.</p></div></div></Card><Card><h2 className="mb-3 font-semibold">Environment</h2><dl className="grid grid-cols-2 gap-3 text-sm"><dt className="text-zinc-500">API</dt><dd>{import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'}</dd><dt className="text-zinc-500">Mode</dt><dd>{import.meta.env.MODE}</dd></dl></Card></div>;
}

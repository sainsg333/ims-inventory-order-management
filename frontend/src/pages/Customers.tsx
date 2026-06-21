import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { createCustomer, getCustomers } from '../api/queries';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const customerSchema = z.object({
  full_name: z.string().trim().min(2, 'Customer name is required').max(255),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
});

type CustomerForm = z.infer<typeof customerSchema>;

export function Customers() {
  const [q, setQ] = useState('');
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ['customers', q], queryFn: () => getCustomers(q) });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: { full_name: '', email: '', phone: '', address: '' },
  });
  const add = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      reset();
      window.dispatchEvent(new CustomEvent('ims:toast', { detail: { message: 'Customer created' } }));
    },
  });
  return <div className="space-y-4"><Card><form className="grid gap-3 lg:grid-cols-6" onSubmit={handleSubmit((values) => add.mutate(values))}><label className="text-sm font-medium lg:col-span-2">Customer name<Input className="mt-1" {...register('full_name')} /></label><label className="text-sm font-medium lg:col-span-2">Email<Input className="mt-1" type="email" {...register('email')} /></label><label className="text-sm font-medium">Phone<Input className="mt-1" {...register('phone')} /></label><div className="flex items-end"><Button disabled={add.isPending} type="submit"><UserPlus size={16} /> Create Customer</Button></div><label className="text-sm font-medium lg:col-span-6">Billing address<Input className="mt-1" {...register('address')} /></label>{Object.values(errors).length > 0 && <p className="text-sm text-red-600 lg:col-span-6">{Object.values(errors)[0]?.message}</p>}</form></Card><Card><div className="relative md:w-80"><Search className="absolute left-3 top-2.5 text-zinc-400" size={16} /><Input className="pl-9" placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} /></div></Card><Card className="overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="border-b border-border bg-zinc-50 dark:bg-zinc-900"><tr><th className="p-3">Name</th><th>Email</th><th>Phone</th><th>Address</th></tr></thead><tbody>{data?.items.length ? data.items.map((c) => <tr className="border-b border-border" key={c.id}><td className="p-3 font-medium">{c.full_name}</td><td>{c.email}</td><td>{c.phone}</td><td>{c.address}</td></tr>) : <tr><td className="p-4 text-zinc-500" colSpan={4}>No customers found.</td></tr>}</tbody></table></Card></div>;
}

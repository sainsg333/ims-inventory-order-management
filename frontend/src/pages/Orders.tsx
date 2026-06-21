import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ban, Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { cancelOrder, createOrder, getCustomers, getOrders, getProducts } from '../api/queries';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const orderSchema = z.object({
  customer_id: z.string().min(1, 'Customer is required'),
  items: z.array(z.object({
    product_id: z.string().min(1, 'Product is required'),
    quantity: z.coerce.number().int().positive('Quantity must be greater than zero'),
  })).min(1, 'At least one item is required'),
});

type OrderForm = z.infer<typeof orderSchema>;

export function Orders() {
  const queryClient = useQueryClient();
  const { data: orders } = useQuery({ queryKey: ['orders'], queryFn: getOrders });
  const { data: customers } = useQuery({ queryKey: ['customers', ''], queryFn: () => getCustomers('') });
  const { data: products } = useQuery({ queryKey: ['products', ''], queryFn: () => getProducts('') });
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: { customer_id: '', items: [{ product_id: '', quantity: 1 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const place = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      reset({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
      window.dispatchEvent(new CustomEvent('ims:toast', { detail: { message: 'Order created' } }));
    },
  });
  const cancel = useMutation({ mutationFn: cancelOrder, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }) });
  const customerName = new Map(customers?.items.map((customer) => [customer.id, customer.full_name]));
  const productName = new Map(products?.items.map((product) => [product.id, product.name]));
  const onSubmit = (values: OrderForm) => place.mutate({ customer_id: Number(values.customer_id), items: values.items.map((item) => ({ product_id: Number(item.product_id), quantity: Number(item.quantity) })) });
  return <div className="space-y-4"><Card><form className="space-y-4" onSubmit={handleSubmit(onSubmit)}><label className="block max-w-xl text-sm font-medium">Customer<select className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-primary dark:bg-zinc-950" {...register('customer_id')}><option value="">Select customer</option>{customers?.items.map((customer) => <option key={customer.id} value={customer.id}>{customer.full_name}</option>)}</select></label><div className="space-y-3">{fields.map((field, index) => <div className="grid gap-3 lg:grid-cols-6" key={field.id}><label className="text-sm font-medium lg:col-span-3">Product<select className="mt-1 h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-primary dark:bg-zinc-950" {...register(`items.${index}.product_id`)}><option value="">Select product</option>{products?.items.filter((product) => product.quantity_in_stock > 0).map((product) => <option key={product.id} value={product.id}>{product.sku} - {product.name} ({product.quantity_in_stock} available)</option>)}</select></label><label className="text-sm font-medium">Quantity<Input className="mt-1" min={1} type="number" {...register(`items.${index}.quantity`)} /></label><div className="flex items-end gap-2 lg:col-span-2"><button className="rounded-md border border-border p-2 disabled:opacity-40" disabled={fields.length === 1} onClick={() => remove(index)} title="Remove line" type="button"><Trash2 size={16} /></button>{index === fields.length - 1 && <button className="rounded-md border border-border p-2" onClick={() => append({ product_id: '', quantity: 1 })} title="Add line" type="button"><Plus size={16} /></button>}</div></div>)}</div>{(errors.customer_id || errors.items) && <p className="text-sm text-red-600">{errors.customer_id?.message ?? errors.items?.message ?? 'Review order items'}</p>}<Button disabled={place.isPending || !customers?.items.length || !products?.items.length} type="submit"><Plus size={16} /> Create Order</Button></form></Card><Card className="overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="border-b border-border bg-zinc-50 dark:bg-zinc-900"><tr><th className="p-3">Order</th><th>Customer</th><th>Status</th><th>Total</th><th>Items</th><th>Action</th></tr></thead><tbody>{orders?.items.length ? orders.items.map((o) => <tr className="border-b border-border" key={o.id}><td className="p-3 font-medium">#{o.id}</td><td>{customerName.get(o.customer_id) ?? o.customer_id}</td><td>{o.status}</td><td>${o.total_amount}</td><td>{o.items.map((item) => `${productName.get(item.product_id) ?? item.product_id} x ${item.quantity}`).join(', ')}</td><td><button className="rounded-md border border-border p-2 disabled:opacity-40" disabled={o.status === 'CANCELLED'} onClick={() => cancel.mutate(o.id)} title="Cancel order"><Ban size={16} /></button></td></tr>) : <tr><td className="p-4 text-zinc-500" colSpan={6}>No orders found.</td></tr>}</tbody></table></Card></div>;
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { PackagePlus, Search } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { createProduct, getProducts } from '../api/queries';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const productSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(255),
  sku: z.string().trim().min(2, 'SKU is required').max(80),
  category: z.string().trim().min(2, 'Category is required').max(120),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  quantity_in_stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  reorder_threshold: z.coerce.number().int().min(0, 'Threshold cannot be negative'),
  description: z.string().trim().optional(),
});

type ProductForm = z.infer<typeof productSchema>;

export function Products() {
  const [q, setQ] = useState('');
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['products', q], queryFn: () => getProducts(q) });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: '', sku: '', category: '', price: 0, quantity_in_stock: 0, reorder_threshold: 0, description: '' },
  });
  const add = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      reset();
      window.dispatchEvent(new CustomEvent('ims:toast', { detail: { message: 'Product registered' } }));
    },
  });
  const onSubmit = (values: ProductForm) => add.mutate({ ...values, price: values.price.toFixed(2) });

  return (
    <div className="space-y-4">
      <Card>
        <form className="grid gap-3 lg:grid-cols-6" onSubmit={handleSubmit(onSubmit)}>
          <label className="text-sm font-medium lg:col-span-2">Product name<Input className="mt-1" {...register('name')} /></label>
          <label className="text-sm font-medium">SKU<Input className="mt-1 uppercase" {...register('sku')} /></label>
          <label className="text-sm font-medium">Category<Input className="mt-1" {...register('category')} /></label>
          <label className="text-sm font-medium">Unit price<Input className="mt-1" step="0.01" type="number" {...register('price')} /></label>
          <label className="text-sm font-medium">Stock<Input className="mt-1" type="number" {...register('quantity_in_stock')} /></label>
          <label className="text-sm font-medium lg:col-span-3">Description<Input className="mt-1" {...register('description')} /></label>
          <label className="text-sm font-medium">Reorder level<Input className="mt-1" type="number" {...register('reorder_threshold')} /></label>
          <div className="flex items-end lg:col-span-2"><Button disabled={add.isPending} type="submit"><PackagePlus size={16} /> Register Product</Button></div>
          {Object.values(errors).length > 0 && <p className="text-sm text-red-600 lg:col-span-6">{Object.values(errors)[0]?.message}</p>}
        </form>
      </Card>
      <Card><div className="relative md:w-80"><Search className="absolute left-3 top-2.5 text-zinc-400" size={16} /><Input className="pl-9" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} /></div></Card>
      <Card className="overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="border-b border-border bg-zinc-50 dark:bg-zinc-900"><tr><th className="p-3">SKU</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Reorder</th></tr></thead><tbody>{isLoading ? <tr><td className="p-4" colSpan={6}>Loading...</td></tr> : data?.items.length ? data.items.map((p) => <tr className="border-b border-border" key={p.id}><td className="p-3 font-medium">{p.sku}</td><td>{p.name}</td><td>{p.category}</td><td>${p.price}</td><td>{p.quantity_in_stock}</td><td>{p.reorder_threshold}</td></tr>) : <tr><td className="p-4 text-zinc-500" colSpan={6}>No products found.</td></tr>}</tbody></table></Card>
    </div>
  );
}

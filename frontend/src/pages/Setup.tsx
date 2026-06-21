import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { bootstrapAdmin } from '../api/queries';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const schema = z.object({
  full_name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(12, 'Use at least 12 characters').max(72, 'Bcrypt passwords must be 72 characters or fewer'),
});

type FormData = z.infer<typeof schema>;

export function Setup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { full_name: '', email: '', password: '' } });
  async function onSubmit(values: FormData) {
    setLoading(true);
    try {
      const tokens = await bootstrapAdmin(values);
      localStorage.setItem('access_token', tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);
      navigate('/');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <Card className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3"><div className="grid size-11 place-items-center rounded-md bg-primary text-white"><ShieldPlus size={20} /></div><div><h1 className="text-xl font-semibold">Initial Setup</h1><p className="text-sm text-zinc-500">Create the first administrator account</p></div></div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="block text-sm font-medium">Full name<Input className="mt-1" {...register('full_name')} /></label>
          {errors.full_name && <p className="text-sm text-red-600">{errors.full_name.message}</p>}
          <label className="block text-sm font-medium">Email<Input className="mt-1" type="email" {...register('email')} /></label>
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
          <label className="block text-sm font-medium">Password<Input className="mt-1" type="password" {...register('password')} /></label>
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
          <Button className="w-full" disabled={loading}>{loading ? 'Creating...' : 'Create Administrator'}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-500"><Link className="font-medium text-primary" to="/login">Back to login</Link></p>
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { login } from '../api/queries';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const schema = z.object({ email: z.string().email(), password: z.string().min(8) });
type FormData = z.infer<typeof schema>;

export function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });
  async function onSubmit(values: FormData) {
    setLoading(true);
    try {
      const tokens = await login(values.email, values.password);
      localStorage.setItem('access_token', tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);
      navigate('/');
    } finally { setLoading(false); }
  }
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <Card className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3"><div className="grid size-11 place-items-center rounded-md bg-primary text-white"><LockKeyhole size={20} /></div><div><h1 className="text-xl font-semibold">IMS Console</h1><p className="text-sm text-zinc-500">Secure operations login</p></div></div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="block text-sm font-medium">Email<Input className="mt-1" {...register('email')} /></label>
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
          <label className="block text-sm font-medium">Password<Input className="mt-1" type="password" {...register('password')} /></label>
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
          <Button className="w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-500"><Link className="font-medium text-primary" to="/setup">Create the first administrator</Link></p>
      </Card>
    </div>
  );
}

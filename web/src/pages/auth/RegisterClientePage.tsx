import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/auth.api';

const schema = z.object({
  razon_social: z.string().min(2, 'Razón social obligatoria'),
  correo:       z.string().email('Correo inválido'),
  contrasena:   z.string().min(6, 'Mínimo 6 caracteres'),
  confirmar:    z.string().min(6, 'Confirma tu contraseña'),
  ruc:          z.string().optional(),
  telefono:     z.string().optional(),
}).refine((d) => d.contrasena === d.confirmar, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmar'],
});

type Form = z.infer<typeof schema>;

export const RegisterClientePage = () => {
  const navigate = useNavigate();
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: Form) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.registerCliente({
        razon_social: data.razon_social,
        correo:       data.correo,
        contrasena:   data.contrasena,
        ruc:          data.ruc || undefined,
        telefono:     data.telefono || undefined,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e?.response?.data?.message || 'Error al crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-bold text-white mb-2">¡Cuenta creada!</h2>
          <p className="text-slate-400 text-sm">Redirigiendo al login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white tracking-tight">LaboratórioSys</h1>
          <p className="text-slate-400 text-sm mt-1">Crea tu cuenta de cliente</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

            {/* Razón social */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Razón social *</label>
              <input
                {...register('razon_social')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Empresa S.A.C."
              />
              {errors.razon_social && <p className="mt-1 text-xs text-red-400">{errors.razon_social.message}</p>}
            </div>

            {/* RUC */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">RUC</label>
              <input
                {...register('ruc')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="20XXXXXXXXX (opcional)"
              />
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Teléfono</label>
              <input
                {...register('telefono')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="9XXXXXXXX (opcional)"
              />
            </div>

            {/* Correo */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Correo *</label>
              <input
                {...register('correo')}
                type="email"
                autoComplete="email"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="contacto@empresa.com"
              />
              {errors.correo && <p className="mt-1 text-xs text-red-400">{errors.correo.message}</p>}
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Contraseña *</label>
              <input
                {...register('contrasena')}
                type="password"
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Mínimo 6 caracteres"
              />
              {errors.contrasena && <p className="mt-1 text-xs text-red-400">{errors.contrasena.message}</p>}
            </div>

            {/* Confirmar contraseña */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirmar contraseña *</label>
              <input
                {...register('confirmar')}
                type="password"
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-white text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Repite tu contraseña"
              />
              {errors.confirmar && <p className="mt-1 text-xs text-red-400">{errors.confirmar.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:text-blue-400 text-white font-medium rounded-lg text-sm transition-colors mt-2"
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-5">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

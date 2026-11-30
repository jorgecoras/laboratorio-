import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../store/auth.store';

const loginSchema = z.object({
  correo: z.string().email('Ingresa un correo válido'),
  contrasena: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading, error, isAuthenticated, user } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.tipo === 'cliente' ? '/portal-cliente' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate, user]);

  const onSubmit = async (data: LoginForm) => {
    useAuthStore.setState({ error: null });
    await login(data as unknown as Parameters<typeof login>[0]);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.22),_transparent_35%),linear-gradient(135deg,_#020617_0%,_#0f172a_42%,_#111827_100%)] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_30px_80px_rgba(15,23,42,0.8)] backdrop-blur-sm sm:p-8">
        <div className="w-full">
          <div className="mx-auto max-w-md">
            <div className="mb-8 text-center lg:text-left">
              <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 20V10m10 10V4M12 20v-8" />
                </svg>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">ROCAP S.A.C</p>
              <h2 className="text-3xl font-bold text-white">Bienvenido</h2>
              <p className="mt-2 text-sm text-slate-400">Ingresa con tu cuenta de administrador o cliente</p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div>
                <label htmlFor="correo" className="mb-2 block text-sm font-medium text-slate-200">
                  Correo electrónico
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm-8 0V8a4 4 0 118 0v4" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v6a2 2 0 002 2h12a2 2 0 002-2v-6" />
                    </svg>
                  </span>
                  <input
                    id="correo"
                    type="email"
                    autoComplete="email"
                    {...register('correo')}
                    aria-invalid={Boolean(errors.correo)}
                    className={`w-full rounded-2xl border bg-slate-900/80 py-3 pl-11 pr-3 text-sm text-white placeholder:text-slate-500 outline-none transition-all focus:ring-2 ${
                      errors.correo
                        ? 'border-red-500/60 focus:border-red-400 focus:ring-red-500/30'
                        : 'border-slate-700 focus:border-blue-500 focus:ring-blue-500/25'
                    }`}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
                {errors.correo && <p className="mt-2 text-xs text-red-400">{errors.correo.message}</p>}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="contrasena" className="block text-sm font-medium text-slate-200">
                    Contraseña
                  </label>
                  <button type="button" className="text-xs text-sky-300 hover:text-sky-200">
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 10V7a5 5 0 0110 0v3M6 10h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2z" />
                    </svg>
                  </span>
                  <input
                    id="contrasena"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...register('contrasena')}
                    aria-invalid={Boolean(errors.contrasena)}
                    className={`w-full rounded-2xl border bg-slate-900/80 py-3 pl-11 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition-all focus:ring-2 ${
                      errors.contrasena
                        ? 'border-red-500/60 focus:border-red-400 focus:ring-red-500/30'
                        : 'border-slate-700 focus:border-blue-500 focus:ring-blue-500/25'
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-200"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.contrasena && <p className="mt-2 text-xs text-red-400">{errors.contrasena.message}</p>}
              </div>

              <label className="flex items-center justify-between gap-3 text-sm text-slate-300">
                <span className="flex items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-500 focus:ring-blue-500" />
                  Recordarme
                </span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-sky-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_16px_35px_rgba(59,130,246,0.45)] transition-all hover:translate-y-[-1px] hover:shadow-[0_18px_40px_rgba(56,189,248,0.45)] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isLoading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Ingresando...
                  </>
                ) : (
                  'Ingresar'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              ¿Eres cliente nuevo?{' '}
              <Link to="/register" className="font-medium text-sky-400 hover:text-sky-300 transition-colors">
                Crea tu cuenta aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

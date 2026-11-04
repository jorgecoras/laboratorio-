import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 * 5 },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Públicas */}
          <Route path="/login" element={<LoginPage />} />

          {/* Privadas */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              {/* Módulos futuros */}
              <Route path="/comercial" element={<div className="p-8 text-slate-500">Módulo Comercial — próximamente</div>} />
              <Route path="/inventario" element={<div className="p-8 text-slate-500">Módulo Inventario — próximamente</div>} />
              <Route path="/compras" element={<div className="p-8 text-slate-500">Módulo Compras — próximamente</div>} />
              <Route path="/laboratorio" element={<div className="p-8 text-slate-500">Módulo Laboratorio — próximamente</div>} />
              <Route path="/operacion" element={<div className="p-8 text-slate-500">Módulo Operaciones — próximamente</div>} />
              <Route path="/ml" element={<div className="p-8 text-slate-500">Módulo ML — próximamente</div>} />
              <Route path="/reportes" element={<div className="p-8 text-slate-500">Módulo Reportes — próximamente</div>} />
              <Route path="/portal" element={<div className="p-8 text-slate-500">Portal — próximamente</div>} />
            </Route>
          </Route>

          {/* Redirect raíz */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

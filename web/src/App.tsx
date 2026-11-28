import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterClientePage } from './pages/auth/RegisterClientePage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ComercialPage } from './pages/comercial/ComercialPage';
import { InventarioPage } from './pages/inventario/InventarioPage';
import { ComprasPage } from './pages/compras/ComprasPage';
import { LaboratorioPage } from './pages/laboratorio/LaboratorioPage';
import { OperacionPage } from './pages/operacion/OperacionPage';
import { PortalPage } from './pages/portal/PortalPage';
import { SolicitudesPage } from './pages/solicitudes/SolicitudesPage';
import { MLPage } from './pages/ml/MLPage';
import { AuditoriaPage } from './pages/auditoria/AuditoriaPage';
import { ReportesPage } from './pages/reportes/ReportesPage';
import { DatosPage } from './pages/datos/DatosPage';
import { PDFPage } from './pages/pdf/PDFPage';
import { ClientPortalPage } from './pages/portal/ClientPortalPage';
import { useAuthStore } from './store/auth.store';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 * 5 },
  },
});

const HomeRedirect = () => {
  const user = useAuthStore((state) => state.user);
  const destination = user && user.tipo === 'cliente' ? '/portal-cliente' : '/dashboard';
  return <Navigate to={destination} replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Públicas */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterClientePage />} />

          {/* Privadas admin */}
          <Route element={<ProtectedRoute role="admin" />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard"   element={<DashboardPage />} />
              <Route path="/comercial"   element={<ComercialPage />} />
              <Route path="/datos"       element={<DatosPage />} />
              <Route path="/pdf"         element={<PDFPage />} />
              <Route path="/ml"          element={<MLPage />} />
              <Route path="/portal"      element={<PortalPage />} />
              <Route path="/solicitudes" element={<SolicitudesPage />} />
              {/* Próximamente */}
              <Route path="/inventario"  element={<InventarioPage />} />
              <Route path="/compras"     element={<ComprasPage />} />
              <Route path="/laboratorio" element={<LaboratorioPage />} />
              <Route path="/operacion"   element={<OperacionPage />} />
              <Route path="/reportes"    element={<ReportesPage />} />
              <Route path="/auditoria"   element={<AuditoriaPage />} />
            </Route>
          </Route>

          {/* Portal cliente */}
          <Route element={<ProtectedRoute role="cliente" />}>
            <Route path="/portal-cliente" element={<ClientPortalPage />} />
          </Route>

          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

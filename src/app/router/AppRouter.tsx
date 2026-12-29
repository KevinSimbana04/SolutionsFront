import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout';
import { usePageTitle } from '@/hooks';
import ProtectedRoute from './protectedRoute';
import { ROUTES } from './routes.config';

// Páginas públicas / sistema
import ActivarCuentaPage from '@/pages/Auth/activarCuenta';
import ConfigurarCredencialesPage from '@/pages/Auth/configurarCredenciales';
import Login from '@/pages/Auth/login';
import NotFound from '@/pages/notFound';
import Unauthorized from '@/pages/unauthorized';

// Páginas de Administrador
import AdminHome from '@/pages/Admin/adminHome';
import AdminOrdersPage from '@/pages/Admin/adminOrders';
import AdminPaymentsPage from '@/pages/Admin/adminPayments';
import AdminSetting from '@/pages/Admin/adminSetting';
import AdminUser from '@/pages/Admin/adminUser';

// Páginas de Administrativo
import AdminisCustomerPage from '@/pages/Adminis/adminisCustomer';
import AdminisEquipmentPage from '@/pages/Adminis/adminisEquipment';
import AdminisHome from '@/pages/Adminis/adminisHome';
import AdminisOrderPage from '@/pages/Adminis/adminisOrder';
import AdminisPaymentsPage from '@/pages/Adminis/adminisPayments';

// Páginas de Técnico
import TechnicalFinishedOrders from '@/pages/Technical/technicalFinishedOrders';
import TechnicalHome from '@/pages/Technical/technicalHome';
import TechnicalOrdersInProgress from '@/pages/Technical/technicalInProgressOrders';

// Páginas de Cliente
import CustomerEquipmentsPage from '@/pages/Customer/customerEquipments';
import CustomerHome from '@/pages/Customer/customerHome';
import CustomerPaymentsPage from '@/pages/Customer/customerPayments';

interface PageWrapperProps {
  title: string;
  children: ReactNode;
}

function PageWrapper({ title, children }: PageWrapperProps) {
  usePageTitle(title);
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.ROOT} element={<Navigate to={ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN} element={<PageWrapper title="Iniciar Sesión"><Login /></PageWrapper>} />
        <Route path={ROUTES.UNAUTHORIZED} element={<PageWrapper title="No Autorizado"><Unauthorized /></PageWrapper>} />
        <Route path={ROUTES.ACTIVATE_ACCOUNT} element={<PageWrapper title="Activar Cuenta"><ActivarCuentaPage /></PageWrapper>} />
        <Route path={ROUTES.CONFIGURE_CREDENTIALS} element={<PageWrapper title="Configurar Credenciales"><ConfigurarCredencialesPage /></PageWrapper>} />

        {/* Módulo Administrador */}
        <Route element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']} />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.ADMIN_HOME} element={<PageWrapper title="Panel Principal Administrador"><AdminHome /></PageWrapper>} />
            <Route path={ROUTES.ADMIN_USERS} element={<PageWrapper title="Usuarios"><AdminUser /></PageWrapper>} />
            <Route path={ROUTES.ADMIN_ORDERS} element={<PageWrapper title="Órdenes de trabajo"><AdminOrdersPage /></PageWrapper>} />
            <Route path={ROUTES.ADMIN_PAYMENTS} element={<PageWrapper title="Cobros y pagos"><AdminPaymentsPage /></PageWrapper>} />
            <Route path={ROUTES.ADMIN_SETTINGS} element={<PageWrapper title="Configuración"><AdminSetting /></PageWrapper>} />
          </Route>
        </Route>

        {/* Módulo Administrativo */}
        <Route element={<ProtectedRoute allowedRoles={['ADMINISTRATIVO']} />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.ADMINIS_HOME} element={<PageWrapper title="Panel Principal Administrativo"><AdminisHome /></PageWrapper>} />
            <Route path={ROUTES.ADMINIS_CUSTOMERS} element={<PageWrapper title="Clientes"><AdminisCustomerPage /></PageWrapper>} />
            <Route path={ROUTES.ADMINIS_EQUIPMENT} element={<PageWrapper title="Equipos"><AdminisEquipmentPage /></PageWrapper>} />
            <Route path={ROUTES.ADMINIS_ORDERS} element={<PageWrapper title="Órdenes"><AdminisOrderPage /></PageWrapper>} />
            <Route path={ROUTES.ADMINIS_PAYMENTS} element={<PageWrapper title="Pagos y entregas"><AdminisPaymentsPage /></PageWrapper>} />
          </Route>
        </Route>

        {/* Módulo Técnico */}
        <Route element={<ProtectedRoute allowedRoles={['TECNICO']} />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.TECHNICAL_HOME} element={<PageWrapper title="Panel Principal Técnico"><TechnicalHome /></PageWrapper>} />
            <Route path={ROUTES.TECHNICAL_ORDERS} element={<PageWrapper title="Órdenes en proceso"><TechnicalOrdersInProgress /></PageWrapper>} />
            <Route path={ROUTES.TECHNICAL_FINISHED} element={<PageWrapper title="Órdenes finalizadas"><TechnicalFinishedOrders /></PageWrapper>} />
          </Route>
        </Route>

        {/* Módulo Cliente */}
        <Route element={<ProtectedRoute allowedRoles={['CLIENTE']} />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.CUSTOMER_HOME} element={<PageWrapper title="Mis órdenes de trabajo"><CustomerHome /></PageWrapper>} />
            <Route path={ROUTES.CUSTOMER_PAYMENTS} element={<PageWrapper title="Mis pagos"><CustomerPaymentsPage /></PageWrapper>} />
            <Route path={ROUTES.CUSTOMER_EQUIPMENTS} element={<PageWrapper title="Mis equipos"><CustomerEquipmentsPage /></PageWrapper>} />
          </Route>
        </Route>

        <Route path="*" element={<PageWrapper title="Página no encontrada"><NotFound /></PageWrapper>} />
      </Routes>
    </BrowserRouter>
  );
}

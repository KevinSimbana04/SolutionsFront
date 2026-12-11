import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './protectedRoute';
import UsePageTitle from './usePageTitle';

//Paginas Publicas
import DashboardLayout from '@/components/layout/dashboardLayout';
import Login from '@/pages/Auth/login';
import ActivarCuentaPage from '@/pages/Auth/activarCuenta';
import ConfigurarCredencialesPage from '@/pages/Auth/configurarCredenciales';
import OlvideContrasenaPage from '@/pages/Auth/forgotPassword';
import RestablecerContrasenaPage from '@/pages/Auth/resetPassword';


//Paginas de Administrador
import AdminUser from '@/pages/Admin/adminUser';
import AdminSetting from '@/pages/Admin/adminSetting';
import AdminOrdersPage from '@/pages/Admin/adminOrders';
import AdminChatbotPage from '@/pages/Admin/adminChatbot';
import AdminStatisticsPage from '@/pages/Admin/adminStatistics';
import AdminHomePage from '@/pages/Admin/adminHome';

//Paginas de Administrativo
import AdminisHome from '@/pages/Adminis/adminisHome';
import AdminisEquipmentPage from '@/pages/Adminis/adminisEquipment';
import AdminisCustomerPage from '@/pages/Adminis/admnisCustomer';
import AdminisOrderPage from '@/pages/Adminis/adminisOrder';
import AdminisChatbotPage from '@/pages/Adminis/adminisChatbot';

//Paginas de Técnico
import TechnicalHome from '@/pages/Technical/technicalHome';
import TechnicalOrdersInProgress from '@/features/orders/components/technicalOrder/technicalInProgressList';
import TechnicalFinishedOrders from '@/features/orders/components/technicalOrder/technicalFinishedList';

//Paginas de Cliente
import CustomerHome from '@/pages/Customer/customerHome';
import AdminPaymentsPage from '@/pages/Admin/adminPayments';
import AdminisPaymentsPage from '@/pages/Adminis/adminisPayments';
import CustomerPaymentsPage from '@/pages/Customer/customerPayments';
import CustomerEquipmentsPage from '@/pages/Customer/customerEquipments';
import CustomerOrderPage from '@/pages/Customer/customerOrder';
import ProfilePage from '@/pages/Profile/profilePage';

interface PageWrapperProps {
  title: string;
  children: React.ReactNode;
}

function PageWrapper({ title, children }: PageWrapperProps) {
  UsePageTitle(title);
  return <>{children}</>;
}
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PageWrapper title="Iniciar Sesión"><Login /></PageWrapper>} />
        <Route path="/unauthorized" element={<PageWrapper title="No Autorizado"><div className="p-10 text-red-500">No autorizado</div></PageWrapper>} />
        <Route path="/activar-cuenta" element={<PageWrapper title="Activar Cuenta"><ActivarCuentaPage /></PageWrapper>} />
        <Route path="/configurar-credenciales" element={<PageWrapper title="Configurar Credenciales"><ConfigurarCredencialesPage /></PageWrapper>} />
        <Route path="/olvide-contrasena" element={<PageWrapper title="Olvidé mi contraseña"><OlvideContrasenaPage /></PageWrapper>} />
        <Route path="/restablecer-contrasena" element={<PageWrapper title="Restablecer contraseña"><RestablecerContrasenaPage /></PageWrapper>} />

        <Route element={<ProtectedRoute allowedRoles={['ADMINISTRADOR', 'ADMINISTRATIVO', 'TECNICO', 'CLIENTE']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/perfil" element={<PageWrapper title="Mi perfil"><ProfilePage /></PageWrapper>} />
          </Route>
        </Route>

        {/* Módulo Administrador */}
        <Route element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']} />}>
          <Route element={<DashboardLayout />}>
             <Route path="/admin/home" element={<PageWrapper title="Panel Principal Administrador"><AdminHomePage /></PageWrapper>} />
             <Route path="/admin/user" element={<PageWrapper title="Usuarios"><AdminUser /></PageWrapper>} />
             <Route path="/admin/setting" element={<PageWrapper title="Configuración"><AdminSetting/></PageWrapper>} />
             <Route path="/admin/orders" element={<PageWrapper title="Órdenes de trabajo"><AdminOrdersPage /></PageWrapper>} />
             <Route path="/admin/payments" element={<PageWrapper title="Cobros y pagos"><AdminPaymentsPage /></PageWrapper>} />
             <Route path="/admin/chatbot" element={<PageWrapper title="Supervisión del chatbot"><AdminChatbotPage /></PageWrapper>} />
             <Route path="/admin/statistics" element={<PageWrapper title="Estadísticas"><AdminStatisticsPage /></PageWrapper>} />
          </Route>
        </Route>

        {/* Módulo Administrativo */}
        <Route element={<ProtectedRoute allowedRoles={['ADMINISTRATIVO']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/administrativo/home" element={<PageWrapper title="Panel Principal Administrativo"><AdminisHome /></PageWrapper>} />
            <Route path="/administrativo/customer" element={<PageWrapper title="Clientes"><AdminisCustomerPage/></PageWrapper>} />
            <Route path="/administrativo/equipment" element={<PageWrapper title="Equipos"><AdminisEquipmentPage/></PageWrapper>}/>
            <Route path="/administrativo/order" element={<PageWrapper title="Órdenes"><AdminisOrderPage/></PageWrapper>} />
            <Route path="/administrativo/payments" element={<PageWrapper title="Pagos y entregas"><AdminisPaymentsPage /></PageWrapper>} />
            <Route path="/administrativo/chatbot" element={<PageWrapper title="Bandeja del chatbot"><AdminisChatbotPage /></PageWrapper>} />
          </Route>
        </Route>
        
        {/* Módulo Técnico */}
        <Route element={<ProtectedRoute allowedRoles={['TECNICO']} />}>
          <Route element={<DashboardLayout />}>
             <Route path="/tecnico/home" element={<PageWrapper title="Panel Principal Técnico"><TechnicalHome /></PageWrapper>} />
             <Route path="/tecnico/ordenes" element={<PageWrapper title="Órdenes en proceso"><TechnicalOrdersInProgress /></PageWrapper>} />
             <Route path="/tecnico/finalizadas" element={<PageWrapper title="Órdenes finalizadas"><TechnicalFinishedOrders /></PageWrapper>} />
          </Route>
        </Route>
        {/* Módulo Cliente */} 
        <Route element={<ProtectedRoute allowedRoles={['CLIENTE']} />}>
          <Route element={<DashboardLayout />}>
             <Route path="/cliente/home" element={<PageWrapper title="Mi perfil"><CustomerHome /></PageWrapper>} />
             <Route path="/cliente/payments" element={<PageWrapper title="Mis pagos"><CustomerPaymentsPage /></PageWrapper>} />
             <Route path="/cliente/equipments" element={<PageWrapper title="Mis equipos"><CustomerEquipmentsPage /></PageWrapper>} />
             <Route path="/cliente/orders" element={<PageWrapper title="Mis órdenes"><CustomerOrderPage /></PageWrapper>} />
          </Route>
        </Route> 

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
import type { ComponentType } from 'react';
import { GrCubes } from 'react-icons/gr';
import { LuClipboardList, LuHistory, LuLayoutDashboard, LuSettings, LuUsers } from 'react-icons/lu';
import type { Rol } from '@/store/authStore';

export const ROUTES = {
    ROOT: '/',
    LOGIN: '/login',
    UNAUTHORIZED: '/unauthorized',
    ACTIVATE_ACCOUNT: '/activar-cuenta',
    CONFIGURE_CREDENTIALS: '/configurar-credenciales',

    ADMIN_HOME: '/admin/home',
    ADMIN_USERS: '/admin/user',
    ADMIN_ORDERS: '/admin/orders',
    ADMIN_PAYMENTS: '/admin/payments',
    ADMIN_SETTINGS: '/admin/setting',

    ADMINIS_HOME: '/administrativo/home',
    ADMINIS_CUSTOMERS: '/administrativo/customer',
    ADMINIS_EQUIPMENT: '/administrativo/equipment',
    ADMINIS_ORDERS: '/administrativo/order',
    ADMINIS_PAYMENTS: '/administrativo/payments',

    TECHNICAL_HOME: '/tecnico/home',
    TECHNICAL_ORDERS: '/tecnico/ordenes',
    TECHNICAL_FINISHED: '/tecnico/finalizadas',

    CUSTOMER_HOME: '/cliente/home',
    CUSTOMER_PAYMENTS: '/cliente/payments',
    CUSTOMER_EQUIPMENTS: '/cliente/equipments',
} as const;

export const HOME_ROUTE_BY_ROLE: Record<Rol, string> = {
    ADMINISTRADOR: ROUTES.ADMIN_HOME,
    ADMINISTRATIVO: ROUTES.ADMINIS_HOME,
    TECNICO: ROUTES.TECHNICAL_HOME,
    CLIENTE: ROUTES.CUSTOMER_HOME,
};

export interface RouteBreadcrumb {
    category: string;
    title: string;
}

export const ROUTE_BREADCRUMBS: Record<string, RouteBreadcrumb> = {
    [ROUTES.ADMIN_HOME]: { category: 'Operación', title: 'Panel general' },
    [ROUTES.ADMIN_USERS]: { category: 'Operación', title: 'Usuarios' },
    [ROUTES.ADMIN_ORDERS]: { category: 'Operación', title: 'Órdenes de trabajo' },
    [ROUTES.ADMIN_PAYMENTS]: { category: 'Operación', title: 'Cobros y pagos' },
    [ROUTES.ADMIN_SETTINGS]: { category: 'Administración', title: 'Configuración' },

    [ROUTES.ADMINIS_HOME]: { category: 'Operación', title: 'Panel general' },
    [ROUTES.ADMINIS_CUSTOMERS]: { category: 'Operación', title: 'Clientes' },
    [ROUTES.ADMINIS_EQUIPMENT]: { category: 'Operación', title: 'Equipos' },
    [ROUTES.ADMINIS_ORDERS]: { category: 'Operación', title: 'Órdenes de trabajo' },
    [ROUTES.ADMINIS_PAYMENTS]: { category: 'Operación', title: 'Pagos y entregas' },

    [ROUTES.TECHNICAL_HOME]: { category: 'Taller', title: 'Bandeja de trabajo' },
    [ROUTES.TECHNICAL_ORDERS]: { category: 'Taller', title: 'Órdenes en proceso' },
    [ROUTES.TECHNICAL_FINISHED]: { category: 'Taller', title: 'Órdenes finalizadas' },

    [ROUTES.CUSTOMER_HOME]: { category: 'Mi cuenta', title: 'Mis reparaciones' },
    [ROUTES.CUSTOMER_PAYMENTS]: { category: 'Mi cuenta', title: 'Mis pagos' },
    [ROUTES.CUSTOMER_EQUIPMENTS]: { category: 'Mi cuenta', title: 'Mis equipos' },
};

export interface NavItem {
    name: string;
    to: string;
    icon: ComponentType<{ className?: string }>;
    roles: Rol[];
    badge?: string | number;
}

export interface NavSection {
    title: string;
    items: NavItem[];
}

export const NAVIGATION_SECTIONS: NavSection[] = [
    {
        title: 'OPERACIÓN',
        items: [
            { name: 'Panel general', to: ROUTES.ADMIN_HOME, icon: LuLayoutDashboard, roles: ['ADMINISTRADOR'] },
            { name: 'Usuarios', to: ROUTES.ADMIN_USERS, icon: LuUsers, roles: ['ADMINISTRADOR'] },
            { name: 'Órdenes', to: ROUTES.ADMIN_ORDERS, icon: LuClipboardList, roles: ['ADMINISTRADOR'] },
            { name: 'Cobros y pagos', to: ROUTES.ADMIN_PAYMENTS, icon: LuHistory, roles: ['ADMINISTRADOR'] },
            { name: 'Inicio', to: ROUTES.ADMINIS_HOME, icon: LuLayoutDashboard, roles: ['ADMINISTRATIVO'] },
            { name: 'Clientes', to: ROUTES.ADMINIS_CUSTOMERS, icon: LuUsers, roles: ['ADMINISTRATIVO'] },
            { name: 'Equipos', to: ROUTES.ADMINIS_EQUIPMENT, icon: GrCubes, roles: ['ADMINISTRATIVO'] },
            { name: 'Órdenes', to: ROUTES.ADMINIS_ORDERS, icon: LuClipboardList, roles: ['ADMINISTRATIVO'] },
            { name: 'Pagos y entregas', to: ROUTES.ADMINIS_PAYMENTS, icon: LuHistory, roles: ['ADMINISTRATIVO'] },
            { name: 'Inicio', to: ROUTES.TECHNICAL_HOME, icon: LuLayoutDashboard, roles: ['TECNICO'] },
            { name: 'En proceso', to: ROUTES.TECHNICAL_ORDERS, icon: LuClipboardList, roles: ['TECNICO'] },
            { name: 'Finalizadas', to: ROUTES.TECHNICAL_FINISHED, icon: LuHistory, roles: ['TECNICO'] },
            { name: 'Mis órdenes', to: ROUTES.CUSTOMER_HOME, icon: LuClipboardList, roles: ['CLIENTE'] },
            { name: 'Mis pagos', to: ROUTES.CUSTOMER_PAYMENTS, icon: LuHistory, roles: ['CLIENTE'] },
            { name: 'Mis equipos', to: ROUTES.CUSTOMER_EQUIPMENTS, icon: GrCubes, roles: ['CLIENTE'] },
        ],
    },
    {
        title: 'ADMINISTRACIÓN',
        items: [
            { name: 'Configuración', to: ROUTES.ADMIN_SETTINGS, icon: LuSettings, roles: ['ADMINISTRADOR'] },
        ],
    },
];

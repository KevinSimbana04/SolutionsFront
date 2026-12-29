import { useState } from 'react';
import { CrudPageLayout } from '@/components/layout';
import EmpleadoForm from '@/features/employee/components/employeeForm';
import EmpleadoTable from '@/features/employee/components/employeeTable';

export default function AdminUser() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <CrudPageLayout
            category="Gestión administrativa"
            title="Usuarios"
            description="Registro de usuarios y gestión de permisos"
        >
            <EmpleadoForm onCreated={() => setRefreshKey((key) => key + 1)} />
            <EmpleadoTable refreshKey={refreshKey} />
        </CrudPageLayout>
    );
}

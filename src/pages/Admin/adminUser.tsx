import { useState } from "react";
import EmpleadoForm from "../../features/employee/components/employeeForm";
import EmpleadoTable from "../../features/employee/components/employeTable";
import PageHeader from "../../components/ui/PageHeader";

export default function AdminUser() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="w-full space-y-8">

            <PageHeader
                category="Gestión administrativa"
                title="Usuarios"
                description="Registro de usuarios y gestión de permisos"
            />
            <EmpleadoForm onCreated={() => setRefreshKey((key) => key + 1)} />
            <EmpleadoTable refreshKey={refreshKey} />
        </div>
    );
}
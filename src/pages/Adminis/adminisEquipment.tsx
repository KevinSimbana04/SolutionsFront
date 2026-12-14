import { useState } from "react";
import EquipoForm from "../../features/equipment/components/equipmentForm";
import EquipoTable from "../../features/equipment/components/equipmentTable";
import PageHeader from "../../components/ui/PageHeader";

export default function AdminisEquipmentPage() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="w-full space-y-8">
            <PageHeader
                category="Gestión administrativa"
                title="Equipos"
                description="Registro de equipos y gestión de información"
            />
            <EquipoForm onCreated={() => setRefreshKey((key) => key + 1)} />
            <EquipoTable refreshKey={refreshKey} />
        </div>
    );
}
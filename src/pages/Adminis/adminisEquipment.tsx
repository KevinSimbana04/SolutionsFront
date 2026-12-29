import { useState } from 'react';
import { CrudPageLayout } from '@/components/layout';
import EquipoForm from '@/features/equipment/components/equipmentForm';
import EquipoTable from '@/features/equipment/components/equipmentTable';

export default function AdminisEquipmentPage() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <CrudPageLayout
            category="Gestión administrativa"
            title="Equipos"
            description="Registro de equipos y gestión de información"
        >
            <EquipoForm onCreated={() => setRefreshKey((key) => key + 1)} />
            <EquipoTable refreshKey={refreshKey} />
        </CrudPageLayout>
    );
}

import { useState } from 'react';
import { CrudPageLayout } from '@/components/layout';
import ClienteForm from '@/features/customer/components/customerForm';
import ClienteTable from '@/features/customer/components/customerTable';

export default function AdminisCustomerPage() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <CrudPageLayout
            category="Gestión administrativa"
            title="Clientes"
            description="Registro de clientes y gestión de información"
        >
            <ClienteForm onCreated={() => setRefreshKey((key) => key + 1)} />
            <ClienteTable refreshKey={refreshKey} />
        </CrudPageLayout>
    );
}

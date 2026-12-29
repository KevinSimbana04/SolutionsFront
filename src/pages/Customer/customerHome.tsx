import { useState } from 'react';
import { LuRefreshCw } from 'react-icons/lu';
import { CrudPageLayout } from '@/components/layout';
import { Button } from '@/components/ui';
import ClientOrderList from '@/features/orders/components/customerOrder/clientOrderList';

export default function CustomerHome() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <CrudPageLayout
            category="Mi cuenta"
            title="Mis órdenes de trabajo"
            description="Consulta el estado actual y revisa los presupuestos de tus reparaciones."
            actions={
                <Button
                    variant="secondary"
                    onClick={() => setRefreshKey((key) => key + 1)}
                >
                    <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                    Actualizar
                </Button>
            }
        >
            <ClientOrderList refreshKey={refreshKey} />
        </CrudPageLayout>
    );
}

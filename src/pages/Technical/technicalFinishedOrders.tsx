import { useState } from 'react';
import { LuRefreshCw } from 'react-icons/lu';
import { CrudPageLayout } from '@/components/layout';
import { Button } from '@/components/ui';
import TechnicalFinishedList from '@/features/orders/components/technicalOrder/technicalFinishedList';

export default function TechnicalFinishedOrders() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <CrudPageLayout
            category="Taller técnico"
            title="Órdenes finalizadas"
            description="Consulta el cierre y el trabajo realizado."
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
            <TechnicalFinishedList refreshKey={refreshKey} />
        </CrudPageLayout>
    );
}

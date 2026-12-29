import { useState } from 'react';
import { LuRefreshCw } from 'react-icons/lu';
import { CrudPageLayout } from '@/components/layout';
import { Button } from '@/components/ui';
import TechnicalInProgressList from '@/features/orders/components/technicalOrder/technicalInProgressList';

export default function TechnicalInProgressOrders() {
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <CrudPageLayout
            category="Taller técnico"
            title="Órdenes en proceso"
            description="Recepción, diagnóstico y reparación de tus órdenes asignadas."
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
            <TechnicalInProgressList refreshKey={refreshKey} />
        </CrudPageLayout>
    );
}

import { useState } from 'react';
import { LuPlus, LuRefreshCw } from 'react-icons/lu';
import { CrudPageLayout } from '@/components/layout';
import { Button, Modal } from '@/components/ui';
import OrderForm from '@/features/orders/components/orderForm';
import OrderTable from '@/features/orders/components/orderTable';

export default function AdminisOrderPage() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [showCreateModal, setShowCreateModal] = useState(false);

    return (
        <CrudPageLayout
            category="Gestión administrativa"
            title="Órdenes"
            description="Registra ingresos, administra presupuestos y haz seguimiento del taller."
            actions={
                <>
                    <Button
                        variant="secondary"
                        onClick={() => setRefreshKey((key) => key + 1)}
                    >
                        <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                        Actualizar
                    </Button>
                    <Button onClick={() => setShowCreateModal(true)}>
                        <LuPlus className="h-4 w-4" aria-hidden="true" />
                        Nueva orden
                    </Button>
                </>
            }
        >
            <OrderTable refreshKey={refreshKey} />

            {showCreateModal && (
                <Modal
                    title="Registrar nueva orden de trabajo"
                    description="Selecciona el cliente, su equipo, el técnico responsable y la fecha estimada de entrega."
                    size="3xl"
                    bodyClassName="px-6 py-5"
                    onClose={() => setShowCreateModal(false)}
                >
                    <OrderForm
                        onCreated={() => {
                            setShowCreateModal(false);
                            setRefreshKey((key) => key + 1);
                        }}
                    />
                </Modal>
            )}
        </CrudPageLayout>
    );
}

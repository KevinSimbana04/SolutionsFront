import { AsyncState } from '@/components/data';
import { Button } from '@/components/ui';
import { useClientOrders } from '../../hooks/useClientOrders';
import ClientOrderCard from './ClientOrderCard';
import ClientOrderDetailModal from './ClientOrderDetailModal';

interface ClientOrderListProps {
    refreshKey?: number;
}

export default function ClientOrderList({ refreshKey = 0 }: ClientOrderListProps) {
    const {
        ordenes,
        isLoading,
        loadError,
        ordenSeleccionada,
        detalle,
        detalleCargando,
        detalleError,
        verDetalle,
        cerrarDetalle,
        recargar,
    } = useClientOrders(refreshKey);

    const ordenConPresupuestoPendiente = ordenes.find(
        (orden) => orden.estadoOrden === 'PRESUPUESTO_ENVIADO',
    );

    return (
        <>
            <section className="overflow-hidden rounded-xl bg-white shadow-sm">
                {!isLoading && !loadError && ordenConPresupuestoPendiente && (
                    <div className="mx-6 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
                        <p className="text-main font-medium">
                            Tienes un presupuesto esperando tu aprobación para iniciar la reparación.
                        </p>
                        <Button
                            size="sm"
                            onClick={() => void verDetalle(ordenConPresupuestoPendiente)}
                            className="bg-amber-600 text-xs font-semibold hover:bg-amber-700"
                        >
                            Revisar ahora
                        </Button>
                    </div>
                )}

                <div className="p-6">
                    {isLoading ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {[1, 2].map((item) => (
                                <div
                                    key={item}
                                    className="h-52 animate-pulse rounded-xl border border-gray-200 bg-gray-50 p-5"
                                />
                            ))}
                        </div>
                    ) : loadError ? (
                        <AsyncState
                            state="error"
                            message="No se pudieron cargar tus órdenes."
                            onRetry={recargar}
                            retryLabel="Actualizar"
                            className="py-10"
                        />
                    ) : ordenes.length === 0 ? (
                        <AsyncState
                            state="empty"
                            message="Aún no tienes órdenes de reparación."
                            className="py-10"
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {ordenes.map((orden) => (
                                <ClientOrderCard
                                    key={orden.ordenId}
                                    orden={orden}
                                    onSelect={(seleccionada) => void verDetalle(seleccionada)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {ordenSeleccionada && (
                <ClientOrderDetailModal
                    orden={ordenSeleccionada}
                    detalle={detalle}
                    isLoading={detalleCargando}
                    loadError={detalleError}
                    onClose={cerrarDetalle}
                    onRetry={() => void verDetalle(ordenSeleccionada)}
                    onBudgetResponded={() => {
                        cerrarDetalle();
                        recargar();
                    }}
                />
            )}
        </>
    );
}

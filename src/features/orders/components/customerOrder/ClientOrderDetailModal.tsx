import { useState } from 'react';

import { AsyncState, DetailSection } from '@/components/data';
import { Modal, OrderStatusBadge } from '@/components/ui';
import ClientBudgetPanel from '@/features/budgets/components/clientBudget/clientBudgetPanel';
import OrderReviewSection from '@/features/reviews/components/OrderReviewSection';
import { formatearFecha } from '@/lib';
import { ESTADOS_CON_PRESUPUESTO } from '../../constants/orderStatus';
import type { DetalleOrdenClienteResponse, ResumenOrdenClienteResponse } from '../../types';

interface ClientOrderDetailModalProps {
    orden: ResumenOrdenClienteResponse;
    detalle: DetalleOrdenClienteResponse | null;
    isLoading: boolean;
    loadError: boolean;
    onClose: () => void;
    onRetry: () => void;
    onBudgetResponded: () => void;
}

export default function ClientOrderDetailModal({
    orden,
    detalle,
    isLoading,
    loadError,
    onClose,
    onRetry,
    onBudgetResponded,
}: ClientOrderDetailModalProps) {
    const estadoActual = detalle?.estadoActual ?? orden.estadoOrden;
    const tienePresupuestoPendiente = estadoActual === 'PRESUPUESTO_ENVIADO';
    const mostrarTabPresupuesto = ESTADOS_CON_PRESUPUESTO.has(estadoActual);
    const [tab, setTab] = useState<'equipo' | 'presupuesto'>(
        orden.estadoOrden === 'PRESUPUESTO_ENVIADO' ? 'presupuesto' : 'equipo',
    );

    return (
        <Modal
            title={`Orden ${orden.codigo}`}
            description={orden.equipoResumen}
            onClose={onClose}
            size="3xl"
            bodyClassName="px-6 py-5"
        >
            <div className="mb-4">
                <OrderStatusBadge estado={estadoActual} />
            </div>

            <OrderReviewSection
                ordenId={orden.ordenId}
                codigoOrden={orden.codigo}
                isEligible={estadoActual === 'ENTREGADO'}
            />

            {!isLoading && !loadError && detalle && (
                <div className="mb-6 flex gap-2 border-b border-gray-200">
                    <button
                        type="button"
                        onClick={() => setTab('equipo')}
                        className={`border-b-2 px-4 py-2 text-main font-medium transition-colors cursor-pointer ${
                            tab === 'equipo'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-gray-500 hover:text-dark'
                        }`}
                    >
                        Datos del equipo
                    </button>
                    {mostrarTabPresupuesto && (
                        <button
                            type="button"
                            onClick={() => setTab('presupuesto')}
                            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2 text-main font-medium transition-colors cursor-pointer ${
                                tab === 'presupuesto'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-500 hover:text-dark'
                            }`}
                        >
                            Presupuesto
                            {tienePresupuestoPendiente && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                    Pendiente
                                </span>
                            )}
                        </button>
                    )}
                </div>
            )}

            {isLoading ? (
                <AsyncState state="loading" message="Cargando detalle de la orden..." className="py-10" />
            ) : loadError || !detalle ? (
                <AsyncState
                    state="error"
                    message="No se pudo cargar el detalle de esta orden."
                    onRetry={onRetry}
                />
            ) : tab === 'presupuesto' && mostrarTabPresupuesto ? (
                <ClientBudgetPanel
                    ordenId={orden.ordenId}
                    estadoOrden={detalle.estadoActual}
                    onResponded={onBudgetResponded}
                />
            ) : (
                <div className="space-y-4">
                    <DetailSection
                        title="Información del equipo"
                        items={[
                            { label: 'Equipo', value: detalle.equipoMarcaModelo },
                            { label: 'Número de serie', value: detalle.numeroSerie },
                            {
                                label: 'Fecha de ingreso',
                                value: formatearFecha(detalle.fechaCreacion, 'Pendiente'),
                            },
                            {
                                label: 'Entrega estimada',
                                value: formatearFecha(detalle.fechaEstimadaEntrega, 'Pendiente'),
                            },
                        ]}
                    >
                        {detalle.fotografiaInicial && (
                            <div className="mt-4">
                                <img
                                    src={detalle.fotografiaInicial}
                                    alt={`Equipo de la orden ${detalle.codigo}`}
                                    className="h-36 w-full max-w-xs rounded-lg border border-gray-200 bg-white object-contain p-1"
                                />
                            </div>
                        )}
                    </DetailSection>
                </div>
            )}
        </Modal>
    );
}

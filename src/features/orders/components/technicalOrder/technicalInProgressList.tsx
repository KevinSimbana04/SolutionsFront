import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { AsyncState, DetailSection } from '@/components/data';
import { Button, OrderStatusBadge, SearchBar } from '@/components/ui';
import DiagnosisForm from '@/features/diagnosis/components/diagnosisForm';
import { ordenService } from '@/features/orders/api/order.service';
import {
    ESTADOS_HABILITADOS_REPARACION,
    ESTADOS_ORDEN_FINALIZADA,
} from '@/features/orders/constants/orderStatus';
import type { DetalleOrdenResponse, OrdenResponse } from '@/features/orders/types';
import RepairForm from '@/features/repairs/components/repairForm';
import { formatearFecha, getErrorMessage, normalizarTexto } from '@/lib';
import TechnicalOrderCard from './TechnicalOrderCard';

interface TechnicalInProgressListProps {
    refreshKey?: number;
}

export default function TechnicalInProgressList({
    refreshKey = 0,
}: TechnicalInProgressListProps) {
    const [ordenes, setOrdenes] = useState<OrdenResponse[]>([]);
    const [ordenSeleccionadaId, setOrdenSeleccionadaId] = useState<number | null>(null);
    const [detalleCargado, setDetalleCargado] = useState<{
        ordenId: number;
        detalle: DetalleOrdenResponse;
    } | null>(null);
    const [detalleFallidoId, setDetalleFallidoId] = useState<number | null>(null);
    const [busqueda, setBusqueda] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [ordenEnProceso, setOrdenEnProceso] = useState<number | null>(null);
    const [ordenDiagnosticoSeleccionada, setOrdenDiagnosticoSeleccionada] =
        useState<OrdenResponse | null>(null);
    const [ordenReparacionSeleccionada, setOrdenReparacionSeleccionada] =
        useState<OrdenResponse | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const ordenesFiltradas = useMemo(() => {
        const termino = normalizarTexto(busqueda.trim());
        if (!termino) return ordenes;

        return ordenes.filter((orden) =>
            [
                orden.codigo,
                orden.equipoResumen,
                orden.clienteNombreCompleto,
                orden.fallaReportada,
                orden.estadoOrden,
            ].some((valor) => valor && normalizarTexto(valor).includes(termino)),
        );
    }, [busqueda, ordenes]);

    const ordenSeleccionada = ordenes.find(
        (orden) => orden.ordenId === ordenSeleccionadaId,
    ) ?? null;
    const detalle = detalleCargado?.ordenId === ordenSeleccionadaId
        ? detalleCargado.detalle
        : null;
    const detailError = detalleFallidoId === ordenSeleccionadaId;
    const detailLoading = ordenSeleccionadaId !== null && !detalle && !detailError;

    useEffect(() => {
        let isCurrent = true;

        const cargarOrdenes = async () => {
            setIsLoading(true);
            setLoadError(false);
            try {
                const data = await ordenService.listarBandejaTecnico();
                if (!isCurrent) return;

                const activas = data.filter(
                    (orden) => !ESTADOS_ORDEN_FINALIZADA.has(orden.estadoOrden),
                );
                setOrdenes(activas);
                setOrdenSeleccionadaId((actual) =>
                    activas.some((orden) => orden.ordenId === actual) ? actual : null,
                );
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar tus órdenes asignadas.'));
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        void cargarOrdenes();
        return () => {
            isCurrent = false;
        };
    }, [reloadKey, refreshKey]);

    useEffect(() => {
        if (!ordenSeleccionadaId) return;

        let isCurrent = true;

        const cargarDetalle = async () => {
            try {
                const data = await ordenService.obtenerDetalle(ordenSeleccionadaId);
                if (isCurrent) {
                    setDetalleCargado({ ordenId: ordenSeleccionadaId, detalle: data });
                    setDetalleFallidoId(null);
                }
            } catch (error) {
                if (isCurrent) {
                    setDetalleFallidoId(ordenSeleccionadaId);
                    toast.error(getErrorMessage(error, 'No se pudo cargar el detalle de la orden.'));
                }
            }
        };

        void cargarDetalle();
        return () => {
            isCurrent = false;
        };
    }, [ordenSeleccionadaId, reloadKey, refreshKey]);

    const ejecutarAccion = async (
        orden: OrdenResponse,
        accion: (ordenId: number) => Promise<OrdenResponse>,
        mensajeExito: string,
        abrirDiagnostico = false,
    ) => {
        setOrdenEnProceso(orden.ordenId);
        try {
            const actualizada = await accion(orden.ordenId);
            setOrdenes((actuales) =>
                actuales.map((item) =>
                    item.ordenId === actualizada.ordenId ? actualizada : item,
                ),
            );
            toast.success(mensajeExito);
            if (abrirDiagnostico) setOrdenDiagnosticoSeleccionada(actualizada);
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo actualizar el estado de la orden.'));
        } finally {
            setOrdenEnProceso(null);
        }
    };

    const renderAccion = (orden: OrdenResponse) => {
        const isProcessing = ordenEnProceso === orden.ordenId;

        if (orden.estadoOrden === 'ASIGNADO_A_TECNICO') {
            return (
                <Button
                    size="sm"
                    onClick={() =>
                        void ejecutarAccion(
                            orden,
                            ordenService.confirmarRecepcionTecnico,
                            'Recepción confirmada.',
                        )
                    }
                    disabled={ordenEnProceso !== null}
                >
                    {isProcessing ? 'Procesando...' : 'Confirmar recepción'}
                </Button>
            );
        }

        if (orden.estadoOrden === 'RECIBIDO_POR_TECNICO') {
            return (
                <Button
                    size="sm"
                    onClick={() =>
                        void ejecutarAccion(
                            orden,
                            ordenService.iniciarDiagnostico,
                            'Diagnóstico iniciado.',
                            true,
                        )
                    }
                    disabled={ordenEnProceso !== null}
                >
                    {isProcessing ? 'Procesando...' : 'Iniciar diagnóstico'}
                </Button>
            );
        }

        if (orden.estadoOrden === 'EN_DIAGNOSTICO') {
            return (
                <Button
                    size="sm"
                    onClick={() => setOrdenDiagnosticoSeleccionada(orden)}
                    disabled={ordenEnProceso !== null}
                >
                    Emitir diagnóstico
                </Button>
            );
        }

        if (ESTADOS_HABILITADOS_REPARACION.has(orden.estadoOrden)) {
            return (
                <Button
                    size="sm"
                    onClick={() => setOrdenReparacionSeleccionada(orden)}
                    disabled={ordenEnProceso !== null}
                >
                    Registrar avance de reparación
                </Button>
            );
        }

        return (
            <p className="text-footer text-gray-500">
                No hay acciones pendientes para esta orden.
            </p>
        );
    };

    return (
        <main className="min-h-[calc(100vh-9rem)] w-full">
            {!ordenSeleccionada && (
                <section className="flex min-h-[32rem] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-5">
                        <div>
                            <h2 className="text-h2 text-dark">Lista de órdenes</h2>
                            <p className="mt-1 text-footer text-gray-500">
                                Recepción, diagnóstico y reparación de tus órdenes asignadas.
                            </p>
                        </div>
                        <SearchBar
                            value={busqueda}
                            onChange={setBusqueda}
                            onSearch={setBusqueda}
                            label="Buscar órdenes asignadas"
                            placeholder="Buscar por orden, equipo o cliente"
                            buttonLabel="Buscar"
                        />
                    </div>

                    <div className="flex-1 p-4">
                        {isLoading ? (
                            <AsyncState state="loading" message="Cargando órdenes asignadas..." />
                        ) : loadError ? (
                            <AsyncState
                                state="error"
                                message="No se pudo cargar la bandeja."
                                onRetry={() => setReloadKey((key) => key + 1)}
                            />
                        ) : ordenesFiltradas.length === 0 ? (
                            <AsyncState
                                state="empty"
                                message={
                                    ordenes.length === 0
                                        ? 'No tienes órdenes en proceso. Consulta las órdenes finalizadas en su sección.'
                                        : 'No hay órdenes que coincidan con la búsqueda.'
                                }
                            />
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                {ordenesFiltradas.map((orden) => (
                                    <TechnicalOrderCard
                                        key={orden.ordenId}
                                        orden={orden}
                                        showEstimatedDate
                                        onSelect={(seleccionada) => {
                                            if (ordenSeleccionadaId !== seleccionada.ordenId) {
                                                setDetalleCargado(null);
                                                setDetalleFallidoId(null);
                                            }
                                            setOrdenSeleccionadaId(seleccionada.ordenId);
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {ordenSeleccionada && (
                <section className="min-h-[32rem] w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <header className="border-b border-gray-200 px-5 py-5 sm:px-7">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="text-footer font-medium uppercase tracking-wide text-gray-500">
                                    Recepción y diagnóstico
                                </p>
                                <h2 className="mt-1 text-h2 text-dark">
                                    {ordenSeleccionada.codigo}
                                </h2>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <OrderStatusBadge estado={ordenSeleccionada.estadoOrden} />
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setOrdenSeleccionadaId(null)}
                                >
                                    Volver a las órdenes
                                </Button>
                            </div>
                        </div>
                    </header>

                    <div className="space-y-6 p-5 sm:p-7">
                        {detailLoading ? (
                            <AsyncState state="loading" message="Cargando detalle de la orden..." />
                        ) : detailError ? (
                            <AsyncState
                                state="error"
                                message="No se pudo cargar el detalle de la orden."
                                onRetry={() => {
                                    setDetalleCargado(null);
                                    setDetalleFallidoId(null);
                                    setReloadKey((key) => key + 1);
                                }}
                            />
                        ) : detalle ? (
                            <DetailSection
                                title="Detalles de recepción"
                                items={[
                                    { label: 'Equipo', value: ordenSeleccionada.equipoResumen },
                                    { label: 'Cliente', value: ordenSeleccionada.clienteNombreCompleto },
                                    {
                                        label: 'Accesorios declarados',
                                        value: detalle.accesorios || 'Sin accesorios registrados',
                                        preserveWhitespace: true,
                                    },
                                    {
                                        label: 'Fecha estimada de entrega',
                                        value: formatearFecha(
                                            ordenSeleccionada.fechaEstimadaEntrega,
                                            'Pendiente',
                                        ),
                                    },
                                    {
                                        label: 'Falla reportada',
                                        value: ordenSeleccionada.fallaReportada || 'Sin falla reportada',
                                        fullWidth: true,
                                    },
                                ]}
                            />
                        ) : null}

                        <div className="border-t border-gray-200 pt-5">
                            <h3 className="mb-2 text-h3 text-dark">Siguiente paso</h3>
                            <p className="mb-4 text-main text-gray-600">
                                Las acciones disponibles dependen del estado actual de esta orden.
                            </p>
                            {renderAccion(ordenSeleccionada)}
                        </div>
                    </div>
                </section>
            )}

            {ordenDiagnosticoSeleccionada && (
                <DiagnosisForm
                    ordenId={ordenDiagnosticoSeleccionada.ordenId}
                    codigoOrden={ordenDiagnosticoSeleccionada.codigo}
                    onClose={() => setOrdenDiagnosticoSeleccionada(null)}
                    onSaved={() => {
                        setOrdenDiagnosticoSeleccionada(null);
                        setDetalleCargado(null);
                        setDetalleFallidoId(null);
                        setReloadKey((key) => key + 1);
                    }}
                />
            )}
            {ordenReparacionSeleccionada && (
                <RepairForm
                    ordenId={ordenReparacionSeleccionada.ordenId}
                    codigoOrden={ordenReparacionSeleccionada.codigo}
                    onClose={() => setOrdenReparacionSeleccionada(null)}
                    onSaved={() => {
                        setOrdenReparacionSeleccionada(null);
                        setDetalleCargado(null);
                        setDetalleFallidoId(null);
                        setReloadKey((key) => key + 1);
                    }}
                />
            )}
        </main>
    );
}

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { AsyncState, DetailSection, type DetailItem } from '@/components/data';
import { Button, OrderStatusBadge } from '@/components/ui';
import { diagnosticoService } from '@/features/diagnosis/api/diagnosis.service';
import type { DiagnosticoResponse } from '@/features/diagnosis/types';
import { ordenService } from '@/features/orders/api/order.service';
import {
    ESTADOS_ORDEN_FINALIZADA,
    formatearEstado,
} from '@/features/orders/constants/orderStatus';
import type { DetalleOrdenResponse, OrdenResponse } from '@/features/orders/types';
import { reparacionService } from '@/features/repairs/api/repair.service';
import type { ReparacionResponse } from '@/features/repairs/types';
import {
    formatearFecha,
    formatearFechaHora,
    formatearMoneda,
    getErrorMessage,
} from '@/lib';
import TechnicalOrderCard from './TechnicalOrderCard';

interface InformacionOrdenFinalizada {
    detalle: DetalleOrdenResponse;
    diagnostico: DiagnosticoResponse | null;
    diagnosticoError: string | null;
    reparaciones: ReparacionResponse[];
}

interface TechnicalFinishedListProps {
    refreshKey?: number;
}

const ESTADOS_POST_DIAGNOSTICO = new Set([
    'PENDIENTE_PRESUPUESTO',
    'SIN_REPARACION',
    'PRESUPUESTO_ENVIADO',
    'PRESUPUESTO_APROBADO',
    'PRESUPUESTO_RECHAZADO',
    'PRESUPUESTO_VENCIDO',
    'EN_REPARACION',
    'EN_ESPERA_REPUESTOS',
    'EN_PRUEBAS',
    'LISTO_PARA_ENTREGA',
    'ENTREGADO',
]);

export default function TechnicalFinishedList({
    refreshKey = 0,
}: TechnicalFinishedListProps) {
    const [ordenes, setOrdenes] = useState<OrdenResponse[]>([]);
    const [ordenSeleccionadaId, setOrdenSeleccionadaId] = useState<number | null>(null);
    const [informacionCargada, setInformacionCargada] = useState<{
        ordenId: number;
        informacion: InformacionOrdenFinalizada;
    } | null>(null);
    const [detalleFallidoId, setDetalleFallidoId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const ordenSeleccionada = ordenes.find(
        (orden) => orden.ordenId === ordenSeleccionadaId,
    ) ?? null;
    const estadoOrdenSeleccionada = ordenSeleccionada?.estadoOrden;
    const informacion = informacionCargada?.ordenId === ordenSeleccionadaId
        ? informacionCargada.informacion
        : null;
    const detailError = detalleFallidoId === ordenSeleccionadaId;
    const detailLoading = ordenSeleccionadaId !== null && !informacion && !detailError;

    useEffect(() => {
        let isCurrent = true;

        const cargarOrdenes = async () => {
            try {
                const data = await ordenService.listarBandejaTecnico();
                if (!isCurrent) return;

                const finalizadas = data.filter((orden) =>
                    ESTADOS_ORDEN_FINALIZADA.has(orden.estadoOrden),
                );
                setOrdenes(finalizadas);
                setLoadError(false);
                setOrdenSeleccionadaId((actual) =>
                    finalizadas.some((orden) => orden.ordenId === actual) ? actual : null,
                );
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar las órdenes finalizadas.'));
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
        if (!ordenSeleccionadaId || !estadoOrdenSeleccionada) return;

        let isCurrent = true;

        const cargarInformacionCompleta = async () => {
            try {
                const [detalle, reparaciones] = await Promise.all([
                    ordenService.obtenerDetalle(ordenSeleccionadaId),
                    reparacionService.listarBitacora(ordenSeleccionadaId),
                ]);
                if (!isCurrent) return;

                const hayDiagnosticoEnHistorial = detalle.historial.some((evento) =>
                    ESTADOS_POST_DIAGNOSTICO.has(evento.estadoNuevo),
                );
                const necesitaDiagnostico =
                    estadoOrdenSeleccionada !== 'CANCELADO' || hayDiagnosticoEnHistorial;

                let diagnostico: DiagnosticoResponse | null = null;
                let diagnosticoError: string | null = null;

                if (necesitaDiagnostico) {
                    try {
                        diagnostico = await diagnosticoService.obtenerDiagnostico(ordenSeleccionadaId);
                    } catch (error) {
                        diagnosticoError = getErrorMessage(error, 'No se pudo consultar el diagnóstico.');
                        toast.error(diagnosticoError);
                    }
                }

                if (isCurrent) {
                    setInformacionCargada({
                        ordenId: ordenSeleccionadaId,
                        informacion: { detalle, diagnostico, diagnosticoError, reparaciones },
                    });
                    setDetalleFallidoId(null);
                }
            } catch (error) {
                if (isCurrent) {
                    setDetalleFallidoId(ordenSeleccionadaId);
                    toast.error(getErrorMessage(error, 'No se pudo cargar la información de la orden.'));
                }
            }
        };

        void cargarInformacionCompleta();
        return () => {
            isCurrent = false;
        };
    }, [ordenSeleccionadaId, estadoOrdenSeleccionada, reloadKey, refreshKey]);

    const buildOrdenItems = (
        orden: OrdenResponse,
        detalle: DetalleOrdenResponse,
    ): DetailItem[] => {
        const items: DetailItem[] = [
            { label: 'Cliente', value: orden.clienteNombreCompleto },
            { label: 'Técnico asignado', value: orden.tecnicoNombreCompleto },
            { label: 'Equipo', value: orden.equipoResumen },
            {
                label: 'Accesorios recibidos',
                value: detalle.accesorios || 'Sin accesorios registrados',
                preserveWhitespace: true,
            },
            { label: 'Fecha de ingreso', value: formatearFecha(detalle.fechaCreacion, 'Pendiente') },
            {
                label: 'Entrega estimada',
                value: formatearFecha(orden.fechaEstimadaEntrega, 'Pendiente'),
            },
            {
                label: 'Falla reportada',
                value: orden.fallaReportada || 'Sin falla reportada',
                preserveWhitespace: true,
                fullWidth: true,
            },
        ];

        if (detalle.datosGenerales.fechaDeEntrega) {
            items.push({
                label: 'Fecha de entrega',
                value: formatearFecha(detalle.datosGenerales.fechaDeEntrega, 'Pendiente'),
            });
        }
        if (detalle.motivoCancelacion) {
            items.push({
                label: 'Motivo de cancelación',
                value: detalle.motivoCancelacion,
                preserveWhitespace: true,
                fullWidth: true,
            });
        }

        return items;
    };

    const buildDiagnosticoItems = (diagnostico: DiagnosticoResponse): DetailItem[] => {
        const items: DetailItem[] = [
            {
                label: 'Causa técnica',
                value: diagnostico.causaProbableTecnico,
                preserveWhitespace: true,
                fullWidth: true,
            },
            {
                label: 'Pruebas realizadas',
                value: diagnostico.pruebasRealizadas,
                preserveWhitespace: true,
                fullWidth: true,
            },
            {
                label: 'Viabilidad',
                value:
                    diagnostico.posibilidadesReparacion === 'TIENE_REPARACION'
                        ? 'Tiene reparación'
                        : 'Sin reparación',
            },
        ];

        if (diagnostico.valorManoObra !== null) {
            items.push({
                label: 'Mano de obra sugerida',
                value: formatearMoneda(Number(diagnostico.valorManoObra)),
            });
        }
        if (diagnostico.repuestosRequeridos) {
            items.push({
                label: 'Repuestos recomendados',
                value: diagnostico.repuestosRequeridos,
                preserveWhitespace: true,
                fullWidth: true,
            });
        }
        if (diagnostico.justificacionInvalida) {
            items.push({
                label: 'Justificación sin reparación',
                value: diagnostico.justificacionInvalida,
                preserveWhitespace: true,
                fullWidth: true,
            });
        }
        if (diagnostico.observacionesTecnico) {
            items.push({
                label: 'Observaciones técnicas',
                value: diagnostico.observacionesTecnico,
                preserveWhitespace: true,
                fullWidth: true,
            });
        }

        return items;
    };

    return (
        <main className="min-h-[calc(100vh-9rem)] w-full">
            {!ordenSeleccionada && (
                <section className="flex min-h-[32rem] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <header className="border-b border-gray-200 px-5 py-5">
                        <h2 className="text-h2 text-dark">Historial de reparaciones</h2>
                        <p className="mt-1 text-footer text-gray-500">
                            {isLoading ? 'Cargando...' : `${ordenes.length} órdenes finalizadas`}
                        </p>
                    </header>

                    <div className="flex-1 p-4">
                        {isLoading ? (
                            <AsyncState state="loading" message="Cargando órdenes finalizadas..." />
                        ) : loadError ? (
                            <AsyncState
                                state="error"
                                message="No se pudieron cargar las órdenes finalizadas."
                                onRetry={() => setReloadKey((key) => key + 1)}
                            />
                        ) : ordenes.length === 0 ? (
                            <AsyncState
                                state="empty"
                                message="Todavía no tienes órdenes finalizadas."
                            />
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                {ordenes.map((orden) => (
                                    <TechnicalOrderCard
                                        key={orden.ordenId}
                                        orden={orden}
                                        onSelect={(seleccionada) => {
                                            setInformacionCargada(null);
                                            setDetalleFallidoId(null);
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
                    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 px-5 py-5 sm:px-7">
                        <div>
                            <p className="text-footer font-medium uppercase tracking-wide text-gray-500">
                                Información de cierre
                            </p>
                            <h2 className="mt-1 text-h2 text-dark">{ordenSeleccionada.codigo}</h2>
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
                    </header>

                    {detailLoading ? (
                        <AsyncState
                            state="loading"
                            message="Cargando información completa de la orden..."
                            className="p-8"
                        />
                    ) : detailError || !informacion ? (
                        <AsyncState
                            state="error"
                            message="No se pudo cargar la información de la orden."
                            onRetry={() => {
                                setInformacionCargada(null);
                                setDetalleFallidoId(null);
                                setReloadKey((key) => key + 1);
                            }}
                            className="p-8"
                        />
                    ) : (
                        <div className="max-h-[calc(100vh-12rem)] overflow-y-auto">
                            <div className="space-y-6 p-5 sm:p-7">
                                <DetailSection
                                    title="Datos de la orden y del equipo"
                                    items={buildOrdenItems(ordenSeleccionada, informacion.detalle)}
                                />

                                <DetailSection
                                    title="Diagnóstico técnico"
                                    items={
                                        informacion.diagnostico
                                            ? buildDiagnosticoItems(informacion.diagnostico)
                                            : undefined
                                    }
                                >
                                    {!informacion.diagnostico && (
                                        <p
                                            className={`text-main ${
                                                informacion.diagnosticoError
                                                    ? 'text-red-600'
                                                    : 'text-gray-500'
                                            }`}
                                        >
                                            {informacion.diagnosticoError
                                                ?? 'No se emitió un diagnóstico para esta orden.'}
                                        </p>
                                    )}
                                </DetailSection>

                                <section
                                    aria-labelledby="finalizada-reparacion-title"
                                    className="border-t border-gray-200 pt-5"
                                >
                                    <h3
                                        id="finalizada-reparacion-title"
                                        className="mb-3 text-h3 text-dark"
                                    >
                                        Bitácora de reparación y pruebas
                                    </h3>
                                    {informacion.reparaciones.length === 0 ? (
                                        <p className="text-main text-gray-500">
                                            No hay avances de reparación registrados.
                                        </p>
                                    ) : (
                                        <ol className="space-y-3">
                                            {informacion.reparaciones.map((reparacion) => (
                                                <li
                                                    key={reparacion.id}
                                                    className="rounded-lg border border-gray-200 p-4"
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <p className="text-main font-semibold text-dark">
                                                            {formatearEstado(reparacion.estadoOperativo)}
                                                        </p>
                                                        <p className="text-footer text-gray-500">
                                                            {formatearFechaHora(reparacion.fechaInicio)}
                                                        </p>
                                                    </div>
                                                    <p className="mt-2 whitespace-pre-wrap text-main text-gray-700">
                                                        {reparacion.bitacoraDeAcciones}
                                                    </p>
                                                    {reparacion.resultadoPrueba && (
                                                        <p className="mt-2 text-main text-gray-700">
                                                            <span className="font-medium">
                                                                Resultado de pruebas:{' '}
                                                            </span>
                                                            {reparacion.resultadoPrueba ===
                                                            'PRUEBAS_SATISFACTORIAS'
                                                                ? 'Satisfactorias'
                                                                : 'Fallidas'}
                                                        </p>
                                                    )}
                                                    {reparacion.historialPruebas && (
                                                        <p className="mt-1 whitespace-pre-wrap text-main text-gray-700">
                                                            <span className="font-medium">
                                                                Observaciones:{' '}
                                                            </span>
                                                            {reparacion.historialPruebas}
                                                        </p>
                                                    )}
                                                    {reparacion.motivoFallo && (
                                                        <p className="mt-1 whitespace-pre-wrap text-main text-gray-700">
                                                            <span className="font-medium">
                                                                Motivo de falla o espera:{' '}
                                                            </span>
                                                            {reparacion.motivoFallo}
                                                        </p>
                                                    )}
                                                    {reparacion.evidencia && (
                                                        <p className="mt-1 break-all text-footer text-gray-500">
                                                            Evidencia: {reparacion.evidencia}
                                                        </p>
                                                    )}
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                                </section>
                            </div>
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}

import { useState } from 'react';
import {
    LuClipboardCheck,
    LuFilePlus,
    LuHistory,
    LuReceipt,
    LuUserCheck,
} from 'react-icons/lu';

import { DataTableCard, TablePagination, TableStateRow } from '@/components/data';
import { OrderStatusBadge, SearchBar } from '@/components/ui';
import BudgetCreateModal from '@/features/budgets/components/budgetCreateModal';
import BudgetDetailsModal from '@/features/budgets/components/budgetDetailsModal';
import { formatearFecha } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import {
    ESTADOS_CON_PRESUPUESTO,
    ESTADOS_INICIALES,
} from '../constants/orderStatus';
import { useAdminOrders } from '../hooks/useAdminOrders';
import type { OrdenResponse } from '../types';
import OrderHistoryModal from './orderHistoryModal';
import OrderReceptionEditModal from './orderReceptionEditModal';

interface OrdenTableProps {
    refreshKey?: number;
}

const iconButtonClassName =
    'inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-1';

export default function OrdenTable({ refreshKey = 0 }: OrdenTableProps) {
    const rolActual = useAuthStore((state) => state.user?.role);
    const {
        ordenes,
        pagina,
        setPagina,
        busquedaInput,
        setBusquedaInput,
        isLoading,
        loadError,
        buscarOrdenes,
        recargar,
    } = useAdminOrders(refreshKey);

    const [ordenParaPresupuestar, setOrdenParaPresupuestar] = useState<OrdenResponse | null>(null);
    const [ordenParaConsultarPresupuesto, setOrdenParaConsultarPresupuesto] =
        useState<OrdenResponse | null>(null);
    const [ordenParaEditarRecepcion, setOrdenParaEditarRecepcion] =
        useState<OrdenResponse | null>(null);
    const [ordenParaVerHistorial, setOrdenParaVerHistorial] = useState<OrdenResponse | null>(null);

    return (
        <>
            <DataTableCard
                title="Órdenes registradas"
                description="Consulta el estado y gestiona los presupuestos de reparación."
                minWidthClass="min-w-[1100px]"
                toolbar={
                    <SearchBar
                        value={busquedaInput}
                        onChange={setBusquedaInput}
                        onSearch={buscarOrdenes}
                        label="Buscar orden por código, nombre o identificación del cliente"
                        placeholder="Código, cliente o identificación"
                        buttonLabel="Buscar órdenes"
                        disabled={isLoading}
                        className="w-full sm:w-auto sm:flex-1 sm:max-w-2xl"
                    />
                }
                columns={[
                    { label: 'Código' },
                    { label: 'Cliente' },
                    { label: 'Equipo' },
                    { label: 'Técnico' },
                    { label: 'Estado' },
                    { label: 'Entrega estimada' },
                    { label: 'Acciones', align: 'right' },
                ]}
                footer={
                    <TablePagination
                        totalElements={ordenes?.totalElements}
                        itemLabel="órdenes"
                        page={ordenes ? ordenes.number : pagina}
                        totalPages={ordenes ? ordenes.totalPages : 1}
                        isLast={!ordenes || ordenes.last}
                        disabled={isLoading}
                        onPrevious={() => setPagina((actual) => Math.max(actual - 1, 0))}
                        onNext={() => setPagina((actual) => actual + 1)}
                    />
                }
            >
                {isLoading ? (
                    <TableStateRow colSpan={7} state="loading" message="Cargando órdenes..." />
                ) : loadError ? (
                    <TableStateRow
                        colSpan={7}
                        state="error"
                        message="No se pudo cargar la lista de órdenes."
                        onRetry={recargar}
                    />
                ) : !ordenes || ordenes.content.length === 0 ? (
                    <TableStateRow colSpan={7} state="empty" message="No se encontraron órdenes." />
                ) : (
                    ordenes.content.map((orden) => (
                        <tr key={orden.ordenId} className="transition-colors hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-dark">{orden.codigo}</td>
                            <td className="px-6 py-4 text-gray-600">{orden.clienteNombreCompleto}</td>
                            <td className="px-6 py-4 text-gray-600">{orden.equipoResumen}</td>
                            <td className="px-6 py-4 text-gray-600">{orden.tecnicoNombreCompleto}</td>
                            <td className="px-6 py-4">
                                <OrderStatusBadge estado={orden.estadoOrden} />
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                                {formatearFecha(orden.fechaEstimadaEntrega, 'Pendiente')}
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex flex-nowrap items-center justify-end gap-1.5">
                                    {orden.estadoOrden === 'PENDIENTE_PRESUPUESTO' ? (
                                        <button
                                            type="button"
                                            onClick={() => setOrdenParaPresupuestar(orden)}
                                            aria-label={`Emitir presupuesto para ${orden.codigo}`}
                                            title="Emitir presupuesto"
                                            className={`${iconButtonClassName} bg-primary text-white hover:bg-primary-hover`}
                                        >
                                            <LuFilePlus className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    ) : ESTADOS_CON_PRESUPUESTO.has(orden.estadoOrden) ? (
                                        <button
                                            type="button"
                                            onClick={() => setOrdenParaConsultarPresupuesto(orden)}
                                            aria-label={`Ver presupuesto de ${orden.codigo}`}
                                            title="Ver presupuesto"
                                            className={`${iconButtonClassName} border border-blue-100 bg-white text-primary hover:bg-blue-50`}
                                        >
                                            <LuReceipt className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    ) : null}
                                    {rolActual === 'ADMINISTRADOR' && (
                                        <button
                                            type="button"
                                            onClick={() => setOrdenParaVerHistorial(orden)}
                                            aria-label={`Ver historial de ${orden.codigo}`}
                                            title="Ver historial"
                                            className={`${iconButtonClassName} text-gray-700 hover:bg-gray-100`}
                                        >
                                            <LuHistory className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    )}
                                    {ESTADOS_INICIALES.has(orden.estadoOrden) && (
                                        <button
                                            type="button"
                                            onClick={() => setOrdenParaEditarRecepcion(orden)}
                                            aria-label={`Editar recepción y técnico de ${orden.codigo}`}
                                            title="Editar recepción y reasignar técnico"
                                            className={`${iconButtonClassName} text-gray-700 hover:bg-gray-100`}
                                        >
                                            <LuClipboardCheck className="h-4 w-4" aria-hidden="true" />
                                            <LuUserCheck className="-ml-1 h-4 w-4" aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))
                )}
            </DataTableCard>

            {ordenParaPresupuestar && (
                <BudgetCreateModal
                    ordenId={ordenParaPresupuestar.ordenId}
                    codigoOrden={ordenParaPresupuestar.codigo}
                    onClose={() => setOrdenParaPresupuestar(null)}
                    onCreated={() => {
                        setOrdenParaPresupuestar(null);
                        recargar();
                    }}
                />
            )}
            {ordenParaConsultarPresupuesto && (
                <BudgetDetailsModal
                    ordenId={ordenParaConsultarPresupuesto.ordenId}
                    codigoOrden={ordenParaConsultarPresupuesto.codigo}
                    onClose={() => setOrdenParaConsultarPresupuesto(null)}
                />
            )}
            {ordenParaEditarRecepcion && (
                <OrderReceptionEditModal
                    orden={ordenParaEditarRecepcion}
                    onClose={() => setOrdenParaEditarRecepcion(null)}
                    onSaved={() => {
                        setOrdenParaEditarRecepcion(null);
                        recargar();
                    }}
                />
            )}
            {rolActual === 'ADMINISTRADOR' && ordenParaVerHistorial && (
                <OrderHistoryModal
                    ordenId={ordenParaVerHistorial.ordenId}
                    codigoOrden={ordenParaVerHistorial.codigo}
                    onClose={() => setOrdenParaVerHistorial(null)}
                />
            )}
        </>
    );
}

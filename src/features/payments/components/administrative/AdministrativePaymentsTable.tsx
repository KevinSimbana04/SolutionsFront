import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import SearchBar from "@/components/ui/SearchBar";
import type { OrdenResponse } from "@/features/orders/types";
import { LuBanknote, LuEye, LuTruck } from "react-icons/lu";

export type AdministrativePaymentAction = {
    order: OrdenResponse;
    mode: "detail" | "register" | "delivery";
};

interface AdministrativePaymentsTableProps {
    orders: OrdenResponse[];
    loading: boolean;
    loadError: boolean;
    searchInput: string;
    onSearchInputChange: (value: string) => void;
    onSearch: (query: string) => void;
    page: number;
    totalPages: number;
    totalElements: number;
    onPageChange: (page: number) => void;
    onAction: (action: AdministrativePaymentAction) => void;
    onRetry: () => void;
}

export default function AdministrativePaymentsTable({
    orders,
    loading,
    loadError,
    searchInput,
    onSearchInputChange,
    onSearch,
    page,
    totalPages,
    totalElements,
    onPageChange,
    onAction,
    onRetry,
}: AdministrativePaymentsTableProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-5 py-5 sm:px-6">
                <div>
                    <h2 className="text-h2 text-dark">Pagos registrados</h2>
                    <p className="mt-1 text-footer text-gray-500">
                        Consulta las órdenes y gestiona pagos y entregas.
                    </p>
                </div>
                <SearchBar
                    value={searchInput}
                    onChange={onSearchInputChange}
                    onSearch={onSearch}
                    label="Buscar pago por código, cliente o identificación"
                    placeholder="Código, cliente o identificación"
                    buttonLabel="Buscar pagos"
                    disabled={loading}
                    className="w-full sm:w-auto sm:flex-1 sm:max-w-2xl"
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-gray-50 text-table uppercase tracking-wide text-gray-500">
                        <tr>
                            <th scope="col" className="px-6 py-3">OT</th>
                            <th scope="col" className="px-6 py-3">Cliente</th>
                            <th scope="col" className="px-6 py-3">Equipo</th>
                            <th scope="col" className="px-6 py-3">Estado</th>
                            <th scope="col" className="px-6 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-main">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                                    Cargando órdenes...
                                </td>
                            </tr>
                        ) : loadError ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-10 text-center text-red-700">
                                    No se pudieron cargar las órdenes.{" "}
                                    <button type="button" onClick={onRetry} className="font-semibold underline">
                                        Reintentar
                                    </button>
                                </td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                                    No se encontraron órdenes.
                                </td>
                            </tr>
                        ) : orders.map((order) => (
                            <tr key={order.ordenId} className="transition-colors hover:bg-blue-50/30">
                                <td className="px-6 py-4 font-medium text-dark">{order.codigo}</td>
                                <td className="px-6 py-4 text-gray-600">{order.clienteNombreCompleto}</td>
                                <td className="px-6 py-4 text-gray-600">{order.equipoResumen}</td>
                                <td className="px-6 py-4">
                                    <OrderStatusBadge estado={order.estadoOrden} />
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-nowrap items-center justify-end gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onAction({ order, mode: "detail" })}
                                            title="Consultar abonos"
                                            aria-label={`Consultar abonos de ${order.codigo}`}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 text-primary transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-primary/40"
                                        >
                                            <LuEye className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onAction({ order, mode: "register" })}
                                            title="Registrar pago"
                                            aria-label={`Registrar pago para ${order.codigo}`}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40"
                                        >
                                            <LuBanknote className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                        {["LISTO_PARA_ENTREGA", "SIN_REPARACION", "PRESUPUESTO_RECHAZADO"].includes(order.estadoOrden) && (
                                            <button
                                                type="button"
                                                onClick={() => onAction({ order, mode: "delivery" })}
                                                title="Registrar entrega"
                                                aria-label={`Registrar entrega del equipo de ${order.codigo}`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-green-200 text-green-700 transition-colors hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-500/40"
                                            >
                                                <LuTruck className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4 text-main text-gray-600">
                <span>{totalElements} órdenes en total</span>
                <div className="flex items-center gap-3">
                    <span>Página {page + 1} de {Math.max(totalPages, 1)}</span>
                    <button
                        type="button"
                        onClick={() => onPageChange(page - 1)}
                        disabled={loading || page === 0}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Anterior
                    </button>
                    <button
                        type="button"
                        onClick={() => onPageChange(page + 1)}
                        disabled={loading || page >= totalPages - 1}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Siguiente
                    </button>
                </div>
            </div>
        </section>
    );
}

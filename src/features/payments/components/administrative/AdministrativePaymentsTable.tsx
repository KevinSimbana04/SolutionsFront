import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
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
    onAction: (action: AdministrativePaymentAction) => void;
    onRetry: () => void;
}

export default function AdministrativePaymentsTable({
    orders,
    loading,
    loadError,
    onAction,
    onRetry,
}: AdministrativePaymentsTableProps) {
    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-50 text-table uppercase text-gray-500">
                    <tr>
                        <th scope="col" className="px-4 py-3">OT</th>
                        <th scope="col" className="px-4 py-3">Cliente</th>
                        <th scope="col" className="px-4 py-3">Equipo</th>
                        <th scope="col" className="px-4 py-3">Estado</th>
                        <th scope="col" className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y text-main">
                    {loading ? (
                        <tr>
                            <td colSpan={5} className="py-10 text-center text-gray-500">
                                Cargando órdenes...
                            </td>
                        </tr>
                    ) : loadError ? (
                        <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-red-700">
                                No se pudieron cargar las órdenes.{" "}
                                <button type="button" onClick={onRetry} className="font-semibold underline">
                                    Reintentar
                                </button>
                            </td>
                        </tr>
                    ) : orders.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="py-10 text-center text-gray-500">
                                No se encontraron órdenes.
                            </td>
                        </tr>
                    ) : orders.map((order) => (
                        <tr key={order.ordenId}>
                            <td className="px-4 py-4 font-medium">{order.codigo}</td>
                            <td className="px-4 py-4">{order.clienteNombreCompleto}</td>
                            <td className="px-4 py-4">{order.equipoResumen}</td>
                            <td className="px-4 py-4">
                                <OrderStatusBadge estado={order.estadoOrden} />
                            </td>
                            <td className="px-4 py-4">
                                <div className="flex justify-end gap-2">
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
    );
}

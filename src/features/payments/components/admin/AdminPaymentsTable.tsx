import PaymentStatusBadge from "@/features/payments/components/PaymentStatusBadge";
import type { OrderBalanceSummary } from "@/features/payments/types";
import { formatCurrency } from "@/utils/date.utils";
import { LuBanknote, LuEye } from "react-icons/lu";

type PaymentAction = { ordenId: number; mode: "detail" | "register" };

interface AdminPaymentsTableProps {
    orders: OrderBalanceSummary[];
    onSelect: (action: PaymentAction) => void;
}

export default function AdminPaymentsTable({ orders, onSelect }: AdminPaymentsTableProps) {
    return (
        <section aria-labelledby="payment-orders-heading" className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-4 sm:px-5">
                <div>
                    <h2 id="payment-orders-heading" className="text-h3 text-dark">Detalle por orden</h2>
                    <p className="mt-1 text-footer text-gray-500">
                        {orders.length} {orders.length === 1 ? "orden encontrada" : "órdenes encontradas"}
                    </p>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                    <thead className="bg-gray-50 text-table uppercase text-gray-500">
                        <tr>
                            <th scope="col" className="px-4 py-3">Nro. OT</th>
                            <th scope="col" className="px-4 py-3">Cliente / equipo</th>
                            <th scope="col" className="px-4 py-3">Último movimiento</th>
                            <th scope="col" className="px-4 py-3 text-right">Presupuestado</th>
                            <th scope="col" className="px-4 py-3 text-right">Abonado</th>
                            <th scope="col" className="px-4 py-3 text-right">Saldo</th>
                            <th scope="col" className="px-4 py-3">Estado</th>
                            <th scope="col" className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-main">
                        {orders.map((order) => (
                            <tr key={order.ordenId} className="hover:bg-gray-50/70">
                                <td className="whitespace-nowrap px-4 py-4 font-semibold text-primary">{order.codigoOrden}</td>
                                <td className="px-4 py-4">
                                    <p className="font-medium text-dark">{order.clienteNombreCompleto}</p>
                                    <p className="mt-0.5 text-footer text-gray-500">{order.equipoResumen}</p>
                                </td>
                                <td className="whitespace-nowrap px-4 py-4 text-gray-600">{order.fechaUltimoPago ?? "Sin pagos"}</td>
                                <td className="whitespace-nowrap px-4 py-4 text-right">{formatCurrency(order.totalPresupuestado)}</td>
                                <td className="whitespace-nowrap px-4 py-4 text-right">{formatCurrency(order.totalAbonado)}</td>
                                <td className={`whitespace-nowrap px-4 py-4 text-right font-semibold ${order.saldoPendiente > 0 ? "text-red-700" : "text-green-700"}`}>
                                    {formatCurrency(order.saldoPendiente)}
                                </td>
                                <td className="whitespace-nowrap px-4 py-4"><PaymentStatusBadge estado={order.estadoPago} /></td>
                                <td className="whitespace-nowrap px-4 py-4">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onSelect({ ordenId: order.ordenId, mode: "detail" })}
                                            title="Consultar abonos"
                                            aria-label={`Consultar abonos de ${order.codigoOrden}`}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 text-primary transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-primary/40"
                                        >
                                            <LuEye className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                        {order.saldoPendiente > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => onSelect({ ordenId: order.ordenId, mode: "register" })}
                                                title="Registrar pago"
                                                aria-label={`Registrar pago para ${order.codigoOrden}`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40"
                                            >
                                                <LuBanknote className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

import { LuDownload, LuLoaderCircle } from "react-icons/lu";
import { formatearFechaHora, formatCurrency } from "@/utils/date.utils";
import type { ClientAbono } from "@/features/payments/types";
import { amountOrZero } from "@/features/payments/utils/payment.utils";

interface CustomerPaymentReceiptsTableProps {
    abonos: ClientAbono[];
    downloadingId: number | null;
    onDownload: (pagoId: number) => void;
}

export default function CustomerPaymentReceiptsTable({
    abonos,
    downloadingId,
    onDownload,
}: CustomerPaymentReceiptsTableProps) {
    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[700px] text-left">
                <thead className="bg-gray-50 text-table uppercase tracking-wide text-gray-500">
                    <tr>
                        <th scope="col" className="px-4 py-3">N.º de recibo</th>
                        <th scope="col" className="px-4 py-3">Fecha y hora</th>
                        <th scope="col" className="px-4 py-3">Método</th>
                        <th scope="col" className="px-4 py-3">Referencia</th>
                        <th scope="col" className="px-4 py-3 text-right">Monto</th>
                        <th scope="col" className="px-4 py-3 text-right">Comprobante</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-main">
                    {abonos.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                                Todavía no tienes abonos registrados para esta orden.
                            </td>
                        </tr>
                    ) : abonos.map((abono) => (
                        <tr key={abono.pagoId} className="transition-colors hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-dark">
                                {abono.numeroRecibo || `#${abono.pagoId}`}
                            </td>
                            <td className="px-4 py-3 text-gray-600">{formatearFechaHora(abono.fechaPago)}</td>
                            <td className="px-4 py-3 text-gray-600">
                                {abono.metodoPago === "TRANSFERENCIA" ? "Transferencia" : "Efectivo"}
                            </td>
                            <td className="px-4 py-3 text-gray-600">{abono.referenciaBancaria || "—"}</td>
                            <td className="px-4 py-3 text-right font-semibold text-dark">
                                {formatCurrency(amountOrZero(abono.monto))}
                            </td>
                            <td className="px-4 py-3 text-right">
                                <button
                                    type="button"
                                    onClick={() => onDownload(abono.pagoId)}
                                    disabled={downloadingId === abono.pagoId}
                                    aria-label={`Descargar recibo ${abono.numeroRecibo || abono.pagoId} en PDF`}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-footer font-semibold text-gray-700 transition-colors hover:border-primary hover:bg-blue-50 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {downloadingId === abono.pagoId
                                        ? <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                                        : <LuDownload className="h-4 w-4" aria-hidden="true" />}
                                    {downloadingId === abono.pagoId ? "Preparando..." : "Descargar PDF"}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

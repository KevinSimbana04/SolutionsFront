import { useEffect, useState } from "react";
import { LuCircleDollarSign, LuDownload, LuLoaderCircle, LuRotateCcw } from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import { useAuthStore } from "@/store/authStore";
import { extractErrorMessage } from "@/utils/error.utils";
import { formatearFechaHora, formatCurrency } from "@/utils/date.utils";
import { paymentApi } from "../api/payment.service";
import type { OrderBalanceSummary, PaymentTransaction } from "../types";
import CancelPaymentModal from "./CancelPaymentModal";

interface Props { ordenId: number; onClose: () => void; onChanged: () => void; }

export default function OrderPaymentsDetailModal({ ordenId, onClose, onChanged }: Props) {
    const role = useAuthStore((state) => state.user?.role);
    const [summary, setSummary] = useState<OrderBalanceSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [downloadingId, setDownloadingId] = useState<number | null>(null);
    const [cancelId, setCancelId] = useState<number | null>(null);
    const reload = async () => {
        setLoading(true);
        setLoadError(false);
        try {
            setSummary(await paymentApi.getOrderPayments(ordenId));
        } catch (error) {
            setLoadError(true);
            toast.error(extractErrorMessage(error));
        }
        finally { setLoading(false); }
    };
    useEffect(() => {
        let active = true;
        paymentApi.getOrderPayments(ordenId)
            .then((response) => {
                if (active) {
                    setSummary(response);
                    setLoadError(false);
                }
            })
            .catch((error: unknown) => {
                if (active) {
                    setLoadError(true);
                    toast.error(extractErrorMessage(error));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [ordenId]);

    const download = async (pago: PaymentTransaction) => {
        setDownloadingId(pago.pagoId);
        try { await paymentApi.downloadReceipt(pago.pagoId); }
        catch (error) { toast.error(extractErrorMessage(error)); }
        finally { setDownloadingId(null); }
    };

    return (
        <ModalShell title="Abonos de la orden" subtitle={summary?.codigoOrden} onClose={onClose} maxWidthClass="max-w-5xl">
            {loading ? (
                <div role="status" className="flex items-center justify-center gap-2 py-10 text-main text-gray-500">
                    <LuLoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-primary" />
                    Cargando historial de pagos...
                </div>
            ) : loadError || !summary ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-main text-red-800">
                    <p className="font-semibold">No se pudo cargar el historial de pagos.</p>
                    <button type="button" onClick={() => void reload()} className="mt-2 inline-flex items-center gap-2 font-semibold underline">
                        <LuRotateCcw aria-hidden="true" className="h-4 w-4" /> Reintentar
                    </button>
                </div>
            ) : (
                <>
                    <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-xl border border-gray-200 bg-white p-4"><span className="text-footer text-gray-500">Presupuestado</span><b className="mt-1 block text-h3 text-dark">{formatCurrency(summary.totalPresupuestado)}</b></div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4"><span className="text-footer text-gray-500">Abonado</span><b className="mt-1 block text-h3 text-primary">{formatCurrency(summary.totalAbonado)}</b></div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4"><span className="text-footer text-gray-500">Saldo pendiente</span><b className={`mt-1 block text-h3 ${summary.saldoPendiente > 0 ? "text-red-700" : "text-green-700"}`}>{formatCurrency(summary.saldoPendiente)}</b></div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4"><span className="text-footer text-gray-500">Cliente</span><b className="mt-1 block text-main text-dark">{summary.clienteNombreCompleto}</b></div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left">
                            <thead className="bg-gray-50 text-table uppercase text-gray-500"><tr><th scope="col" className="px-3 py-3">Recibo</th><th scope="col">Fecha</th><th scope="col">Método</th><th scope="col">Monto</th><th scope="col">Estado</th><th scope="col" className="text-right">Acciones</th></tr></thead>
                            <tbody className="divide-y divide-gray-100 text-main">
                                {summary.pagos.length === 0 ? (
                                    <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500"><LuCircleDollarSign aria-hidden="true" className="mx-auto mb-2 h-6 w-6 text-secondary" />Todavía no hay abonos registrados.</td></tr>
                                ) : summary.pagos.map((pago) => (
                                    <tr key={pago.pagoId}>
                                        <td className="px-3 py-3 font-medium text-dark">{pago.pagoId}</td>
                                        <td className="py-3">{formatearFechaHora(pago.fechaPago)}</td>
                                        <td className="py-3">{pago.metodoPago}</td>
                                        <td className={`py-3 font-medium ${pago.estadoPago === "ANULADO" ? "text-red-600 line-through" : ""}`}>{formatCurrency(pago.monto)}</td>
                                        <td className="py-3">{pago.estadoPago === "ANULADO" ? <div><span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">ANULADO</span>{pago.motivoAnulacion && <p className="mt-1 max-w-48 text-xs text-gray-500">{pago.motivoAnulacion}</p>}</div> : <span className="text-green-700">ACTIVO</span>}</td>
                                        <td className="py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button type="button" onClick={() => void download(pago)} disabled={downloadingId === pago.pagoId} title="Descargar comprobante" className="rounded-lg border p-2 hover:bg-gray-50 disabled:opacity-50">
                                                    {downloadingId === pago.pagoId ? <LuLoaderCircle className="animate-spin" /> : <LuDownload />}
                                                </button>
                                                {role === "ADMINISTRADOR" && pago.estadoPago === "ACTIVO" && summary.estadoOrden !== "ENTREGADO" && (
                                                    <button type="button" onClick={() => setCancelId(pago.pagoId)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50">Anular pago</button>
                                                )}
                                                {role === "ADMINISTRADOR" && summary.estadoOrden === "ENTREGADO" && pago.estadoPago === "ACTIVO" && (
                                                    <button type="button" disabled title="No se pueden anular pagos de una orden entregada" className="rounded-lg border px-3 py-1.5 text-xs text-gray-400">Anular pago</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {cancelId !== null && <CancelPaymentModal pagoId={cancelId} onClose={() => setCancelId(null)} onCancelled={() => { setCancelId(null); void reload(); onChanged(); }} />}
        </ModalShell>
    );
}

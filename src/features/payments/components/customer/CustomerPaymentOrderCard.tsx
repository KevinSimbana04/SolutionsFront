import PaymentStatusBadge from "@/features/payments/components/PaymentStatusBadge";
import type { ClientPaymentState } from "@/features/payments/types";
import { amountOrZero } from "@/features/payments/utils/payment.utils";
import { formatCurrency } from "@/utils/date.utils";
import CustomerPaymentReceiptsTable from "./CustomerPaymentReceiptsTable";

interface CustomerPaymentOrderCardProps {
    payment: ClientPaymentState;
    downloadingId: number | null;
    onDownload: (pagoId: number) => void;
}

export default function CustomerPaymentOrderCard({
    payment,
    downloadingId,
    onDownload,
}: CustomerPaymentOrderCardProps) {
    const totalPresupuestado = amountOrZero(payment.totalPresupuestado);
    const totalAbonado = amountOrZero(payment.totalAbonado);
    const saldoPendiente = amountOrZero(payment.saldoPendiente);
    const progress = totalPresupuestado > 0
        ? Math.min(100, Math.max(0, (totalAbonado / totalPresupuestado) * 100))
        : 0;

    return (
        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 p-5 sm:px-6">
                <div className="min-w-0">
                    <p className="text-footer font-semibold uppercase tracking-wide text-primary">
                        Orden {payment.codigoOrden}
                    </p>
                    <h2 className="mt-1 text-h3 text-dark">{payment.equipoResumen}</h2>
                </div>
                <PaymentStatusBadge estado={payment.estadoPago} />
            </div>

            <div className="p-5 sm:p-6">
                <div
                    role="progressbar"
                    aria-label={`Progreso de pago de la orden ${payment.codigoOrden}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress)}
                    className="h-2.5 overflow-hidden rounded-full bg-gray-100"
                >
                    <div
                        className={`h-full rounded-full transition-all ${saldoPendiente > 0 ? "bg-primary" : "bg-green-600"}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-gray-50 p-3.5">
                        <dt className="text-footer text-gray-500">Total presupuestado</dt>
                        <dd className="mt-1 text-h3 text-dark">{formatCurrency(totalPresupuestado)}</dd>
                    </div>
                    <div className="rounded-xl bg-blue-50/70 p-3.5">
                        <dt className="text-footer text-gray-600">Total abonado</dt>
                        <dd className="mt-1 text-h3 text-primary">{formatCurrency(totalAbonado)}</dd>
                    </div>
                    <div className={`rounded-xl p-3.5 ${saldoPendiente > 0 ? "bg-amber-50" : "bg-green-50"}`}>
                        <dt className="text-footer text-gray-600">Saldo pendiente</dt>
                        <dd className={`mt-1 text-h3 ${saldoPendiente > 0 ? "text-amber-800" : "text-green-800"}`}>
                            {formatCurrency(saldoPendiente)}
                        </dd>
                    </div>
                </dl>

                <section className="mt-6" aria-label={`Historial de recibos de la orden ${payment.codigoOrden}`}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-h3 text-dark">Historial de recibos</h3>
                        <span className="text-footer text-gray-500">
                            {payment.abonos.length} {payment.abonos.length === 1 ? "abono" : "abonos"}
                        </span>
                    </div>
                    <CustomerPaymentReceiptsTable
                        abonos={payment.abonos}
                        downloadingId={downloadingId}
                        onDownload={onDownload}
                    />
                </section>
            </div>
        </article>
    );
}

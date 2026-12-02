import {
    LuCheck,
    LuLoaderCircle,
    LuRefreshCw,
    LuTriangle,
} from "react-icons/lu";

import type { OrderBalanceSummary } from "../types";
import { formatCurrency } from "@/utils/date.utils";

export type OrderBalanceLoadStatus = "loading" | "ready" | "error";

interface Props {
    balance: OrderBalanceSummary | null;
    status: OrderBalanceLoadStatus;
    onRetry: () => void;
    onRegisterPayment: () => void;
}

export default function OrderDeliveryBalanceStatus({
    balance,
    status,
    onRetry,
    onRegisterPayment,
}: Props) {
    return (
        <>
            {status === "loading" && (
                <div role="status" className="mb-5 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-main text-gray-600">
                    <LuLoaderCircle className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
                    Validando que la orden no tenga saldo pendiente...
                </div>
            )}

            {status === "error" && (
                <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="flex items-start gap-3 text-red-800">
                        <LuTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        <div>
                            <p className="font-semibold">No se pudo validar el saldo de la orden</p>
                            <p className="mt-1 text-main">
                                La entrega queda bloqueada hasta confirmar que el saldo esté en cero.
                            </p>
                            <button
                                type="button"
                                onClick={onRetry}
                                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-3 py-2 text-main font-semibold text-red-800 transition-colors hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400"
                            >
                                <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                                Reintentar validación
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {status === "ready" && balance && (
                <div className={`mb-5 rounded-xl border p-4 ${balance.saldoPendiente > 0 ? "border-amber-300 bg-amber-50" : "border-green-200 bg-green-50"}`}>
                    <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white ${balance.saldoPendiente > 0 ? "text-amber-700" : "text-green-700"}`}>
                            {balance.saldoPendiente > 0
                                ? <LuTriangle className="h-5 w-5" aria-hidden="true" />
                                : <LuCheck className="h-5 w-5" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className={`font-semibold ${balance.saldoPendiente > 0 ? "text-amber-900" : "text-green-900"}`}>
                                {balance.saldoPendiente > 0 ? "No es posible entregar todavía" : "Saldo validado"}
                            </p>
                            <div className="mt-3 grid grid-cols-1 gap-2 text-main sm:grid-cols-3">
                                <p className="text-gray-700">Presupuesto: <span className="font-semibold">{formatCurrency(balance.totalPresupuestado)}</span></p>
                                <p className="text-gray-700">Abonado: <span className="font-semibold">{formatCurrency(balance.totalAbonado)}</span></p>
                                <p className={balance.saldoPendiente > 0 ? "font-semibold text-amber-900" : "font-semibold text-green-800"}>
                                    Saldo: {formatCurrency(balance.saldoPendiente)}
                                </p>
                            </div>
                            {balance.saldoPendiente > 0 && (
                                <>
                                    <p className="mt-2 text-main text-amber-900">
                                        Registra el pago pendiente antes de autorizar la salida del equipo.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={onRegisterPayment}
                                        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
                                    >
                                        Registrar pago
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

import { paymentApi } from "@/features/payments/api/payment.service";
import type { ClientPaymentState } from "@/features/payments/types";
import { amountOrZero } from "@/features/payments/utils/payment.utils";
import { extractErrorMessage } from "@/utils/error.utils";
import CustomerPaymentOrderCard from "./CustomerPaymentOrderCard";
import CustomerPaymentsHeader from "./CustomerPaymentsHeader";
import CustomerPaymentsSummary from "./CustomerPaymentsSummary";
import {
    CustomerPaymentsEmptyState,
    CustomerPaymentsErrorState,
    CustomerPaymentsLoadingState,
} from "./CustomerPaymentsStates";

type LoadState = "loading" | "ready" | "error";

export default function CustomerPaymentsDashboard() {
    const [payments, setPayments] = useState<ClientPaymentState[]>([]);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [reloadKey, setReloadKey] = useState(0);
    const [downloadingId, setDownloadingId] = useState<number | null>(null);

    useEffect(() => {
        let active = true;
        paymentApi.getClientPayments()
            .then((response) => {
                if (!active) return;
                setPayments(response);
                setLoadState("ready");
            })
            .catch((error: unknown) => {
                if (!active) return;
                setLoadState("error");
                toast.error(extractErrorMessage(error));
            });
        return () => {
            active = false;
        };
    }, [reloadKey]);

    const refresh = () => {
        setLoadState("loading");
        setReloadKey((key) => key + 1);
    };

    const download = async (pagoId: number) => {
        setDownloadingId(pagoId);
        try {
            await paymentApi.downloadReceipt(pagoId);
        } catch (error) {
            const forbidden = isAxiosError(error) && error.response?.status === 403;
            toast.error(forbidden
                ? "No tiene autorización para visualizar este comprobante."
                : extractErrorMessage(error));
        } finally {
            setDownloadingId(null);
        }
    };

    const totals = payments.reduce((result, payment) => ({
        presupuestado: result.presupuestado + amountOrZero(payment.totalPresupuestado),
        abonado: result.abonado + amountOrZero(payment.totalAbonado),
        saldo: result.saldo + amountOrZero(payment.saldoPendiente),
        recibos: result.recibos + payment.abonos.length,
    }), { presupuestado: 0, abonado: 0, saldo: 0, recibos: 0 });

    return (
        <section className="space-y-6">
            <CustomerPaymentsHeader
                isLoading={loadState === "loading"}
                onRefresh={refresh}
            />

            {loadState === "ready" && payments.length > 0 && (
                <CustomerPaymentsSummary
                    presupuestado={totals.presupuestado}
                    abonado={totals.abonado}
                    saldo={totals.saldo}
                    recibos={totals.recibos}
                />
            )}

            {loadState === "loading" && <CustomerPaymentsLoadingState />}
            {loadState === "error" && <CustomerPaymentsErrorState onRetry={refresh} />}
            {loadState === "ready" && payments.length === 0 && <CustomerPaymentsEmptyState />}

            {loadState === "ready" && payments.length > 0 && (
                <div className="space-y-5" aria-live="polite">
                    {payments.map((payment) => (
                        <CustomerPaymentOrderCard
                            key={payment.ordenId}
                            payment={payment}
                            downloadingId={downloadingId}
                            onDownload={(pagoId) => void download(pagoId)}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

import { paymentApi, type AdminPaymentFilters } from "@/features/payments/api/payment.service";
import type { AdminPaymentsResponse } from "@/features/payments/types";
import { extractErrorMessage } from "@/utils/error.utils";
import { getTodayLocalDate } from "@/utils/date.utils";
import OrderPaymentsDetailModal from "@/features/payments/components/OrderPaymentsDetailModal";
import RegisterPaymentModal from "@/features/payments/components/RegisterPaymentModal";
import AdminPaymentsFiltersForm from "./AdminPaymentsFiltersForm";
import AdminPaymentsMetrics from "./AdminPaymentsMetrics";
import AdminPaymentsTable from "./AdminPaymentsTable";
import { AdminPaymentsEmptyState, AdminPaymentsLoadError } from "./AdminPaymentsStates";

const initialFilters = (): AdminPaymentFilters => ({
    fechaInicio: getTodayLocalDate(),
    fechaFin: getTodayLocalDate(),
});

type PaymentAction = { ordenId: number; mode: "detail" | "register" };

export default function AdminPaymentsDashboard() {
    const [data, setData] = useState<AdminPaymentsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [dateRangeError, setDateRangeError] = useState("");
    const [filters, setFilters] = useState<AdminPaymentFilters>(initialFilters);
    const [selected, setSelected] = useState<PaymentAction | null>(null);

    const load = useCallback(async (next: AdminPaymentFilters) => {
        if (next.fechaInicio && next.fechaFin && next.fechaInicio > next.fechaFin) {
            setDateRangeError("La fecha de inicio debe ser anterior o igual a la fecha de fin.");
            return;
        }
        setDateRangeError("");
        setLoading(true);
        setLoadError(false);
        try {
            setData(await paymentApi.getAdminPayments(next));
        } catch (error) {
            setLoadError(true);
            toast.error(extractErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        paymentApi.getAdminPayments(initialFilters())
            .then((response) => {
                if (active) {
                    setData(response);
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
        return () => {
            active = false;
        };
    }, []);

    const setPeriod = (period: "today" | "week" | "month") => {
        const end = getTodayLocalDate();
        const startDate = new Date();
        if (period === "week") startDate.setDate(startDate.getDate() - 6);
        if (period === "month") startDate.setDate(1);
        const start = period === "today"
            ? end
            : `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;
        const next = { ...filters, fechaInicio: start, fechaFin: end };
        setFilters(next);
        void load(next);
    };

    const resetFilters = () => {
        const next = initialFilters();
        setFilters(next);
        void load(next);
    };

    const noResults = !loading && data?.ordenes.length === 0;

    return (
        <section className="space-y-6">
            <header>
                <p className="text-footer font-semibold uppercase tracking-wide text-primary">Gestión financiera</p>
                <h1 className="mt-1 text-h1 text-dark">Cobros y saldos pendientes</h1>
                <p className="mt-2 text-main text-gray-500">
                    Revisa los movimientos del taller y las cuentas por cobrar.
                </p>
            </header>

            <AdminPaymentsMetrics data={data} />

            <AdminPaymentsFiltersForm
                filters={filters}
                loading={loading}
                dateRangeError={dateRangeError}
                onFiltersChange={setFilters}
                onSubmit={() => void load(filters)}
                onSetPeriod={setPeriod}
                onReset={resetFilters}
            />

            {loadError && !data && (
                <AdminPaymentsLoadError onRetry={() => void load(filters)} />
            )}

            {noResults && <AdminPaymentsEmptyState />}

            {data && data.ordenes.length > 0 && (
                <AdminPaymentsTable
                    orders={data.ordenes}
                    onSelect={(action) => setSelected(action)}
                />
            )}

            {selected?.mode === "register" && (
                <RegisterPaymentModal
                    ordenId={selected.ordenId}
                    onClose={() => setSelected(null)}
                    onSaved={() => {
                        setSelected(null);
                        void load(filters);
                    }}
                />
            )}
            {selected?.mode === "detail" && (
                <OrderPaymentsDetailModal
                    ordenId={selected.ordenId}
                    onClose={() => setSelected(null)}
                    onChanged={() => void load(filters)}
                />
            )}
        </section>
    );
}

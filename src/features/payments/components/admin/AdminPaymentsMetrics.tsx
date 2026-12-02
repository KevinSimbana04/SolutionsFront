import { LuCircleDollarSign, LuClipboardList, LuWallet } from "react-icons/lu";
import type { AdminPaymentsResponse } from "@/features/payments/types";
import { formatCurrency } from "@/utils/date.utils";

export default function AdminPaymentsMetrics({ data }: { data: AdminPaymentsResponse | null }) {
    const metrics = [
        {
            label: "Total recaudado",
            value: data ? formatCurrency(data.totalRecaudado) : "$0.00",
            description: "Pagos recibidos en el periodo",
            icon: LuCircleDollarSign,
            accent: "text-primary bg-blue-50",
        },
        {
            label: "Saldos pendientes",
            value: data ? formatCurrency(data.totalSaldosPendientes) : "$0.00",
            description: "Monto pendiente de cobro",
            icon: LuWallet,
            accent: "text-secondary bg-sky-50",
        },
        {
            label: "Órdenes con deuda",
            value: String(data?.cantidadOrdenesConDeuda ?? 0),
            description: "Órdenes con saldo activo",
            icon: LuClipboardList,
            accent: "text-accent bg-cyan-50",
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {metrics.map(({ label, value, description, icon: Icon, accent }) => (
                <article key={label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-main font-medium text-gray-600">{label}</p>
                            <p className="mt-2 text-h2 text-dark" aria-live="polite">{value}</p>
                            <p className="mt-1 text-footer text-gray-500">{description}</p>
                        </div>
                        <span className={`rounded-xl p-3 ${accent}`}>
                            <Icon aria-hidden="true" className="h-5 w-5" />
                        </span>
                    </div>
                </article>
            ))}
        </div>
    );
}

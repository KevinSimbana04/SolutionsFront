import { LuCircleDollarSign, LuDownload, LuReceipt } from "react-icons/lu";
import { formatCurrency } from "@/utils/date.utils";

interface CustomerPaymentsSummaryProps {
    presupuestado: number;
    abonado: number;
    saldo: number;
    recibos: number;
}

export default function CustomerPaymentsSummary({
    presupuestado,
    abonado,
    saldo,
    recibos,
}: CustomerPaymentsSummaryProps) {
    const cards = [
        {
            label: "Total presupuestado",
            value: formatCurrency(presupuestado),
            icon: <LuReceipt className="h-5 w-5" aria-hidden="true" />,
            tone: "blue",
        },
        {
            label: "Total abonado",
            value: formatCurrency(abonado),
            icon: <LuCircleDollarSign className="h-5 w-5" aria-hidden="true" />,
            tone: "green",
        },
        {
            label: "Saldo pendiente",
            value: formatCurrency(saldo),
            icon: <LuCircleDollarSign className="h-5 w-5" aria-hidden="true" />,
            tone: saldo > 0 ? "amber" : "green",
        },
        {
            label: "Recibos disponibles",
            value: recibos.toString(),
            icon: <LuDownload className="h-5 w-5" aria-hidden="true" />,
            tone: "blue",
        },
    ] as const;
    const toneClasses = {
        blue: "bg-blue-50 text-primary",
        green: "bg-green-50 text-green-700",
        amber: "bg-amber-50 text-amber-700",
    };

    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, icon, tone }) => (
                <article key={label} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
                        {icon}
                    </span>
                    <div className="min-w-0">
                        <p className="text-footer text-gray-500">{label}</p>
                        <p className="mt-0.5 truncate text-h3 text-dark">{value}</p>
                    </div>
                </article>
            ))}
        </div>
    );
}

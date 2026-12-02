import { PAYMENT_STATUS_LABELS } from "../constants/paymentStatus";

export default function PaymentStatusBadge({ estado }: { estado: string }) {
    const className = estado === "PAGADO"
        ? "bg-green-100 text-green-700"
        : estado === "PAGO_PARCIAL"
            ? "bg-amber-100 text-amber-700"
            : "bg-red-100 text-red-700";
    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{PAYMENT_STATUS_LABELS[estado] ?? estado}</span>;
}

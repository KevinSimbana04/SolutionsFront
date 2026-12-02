import { LuReceipt, LuRefreshCw } from "react-icons/lu";

interface CustomerPaymentsHeaderProps {
    isLoading: boolean;
    onRefresh: () => void;
}

export default function CustomerPaymentsHeader({
    isLoading,
    onRefresh,
}: CustomerPaymentsHeaderProps) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary">
                    <LuReceipt className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                    <h1 className="text-h1 text-dark">Mis pagos y recibos</h1>
                    <p className="mt-1 text-main text-gray-500">
                        Consulta tus saldos y descarga el comprobante PDF de cada abono.
                    </p>
                </div>
            </div>
            <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-main font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <LuRefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} aria-hidden="true" />
                Actualizar
            </button>
        </header>
    );
}

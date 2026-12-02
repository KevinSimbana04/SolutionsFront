import { LuWallet } from "react-icons/lu";

export function AdminPaymentsLoadError({ onRetry }: { onRetry: () => void }) {
    return (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-main text-red-800">
            <p className="font-semibold">No se pudo cargar el resumen de cobros.</p>
            <button type="button" onClick={onRetry} className="mt-2 font-semibold underline">
                Reintentar consulta
            </button>
        </div>
    );
}

export function AdminPaymentsEmptyState() {
    return (
        <div className="rounded-xl border border-gray-200 bg-white px-5 py-12 text-center shadow-sm">
            <LuWallet aria-hidden="true" className="mx-auto h-8 w-8 text-secondary" />
            <h2 className="mt-3 text-h3 text-dark">Sin movimientos para este periodo</h2>
            <p className="mt-1 text-main text-gray-500">
                No se registran movimientos de cobro ni saldos pendientes en el periodo seleccionado.
            </p>
        </div>
    );
}

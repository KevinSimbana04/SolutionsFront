import { LuLoaderCircle, LuReceipt, LuRefreshCw, LuTriangle } from "react-icons/lu";

export function CustomerPaymentsLoadingState() {
    return (
        <div role="status" className="rounded-2xl border border-gray-100 bg-white py-12 text-center shadow-sm">
            <LuLoaderCircle className="mx-auto h-7 w-7 animate-spin text-primary" aria-hidden="true" />
            <p className="mt-3 text-main text-gray-600">Cargando tus pagos y recibos...</p>
        </div>
    );
}

export function CustomerPaymentsErrorState({ onRetry }: { onRetry: () => void }) {
    return (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <LuTriangle className="mx-auto h-7 w-7 text-red-600" aria-hidden="true" />
            <p className="mt-3 text-h3 text-red-900">No se pudo cargar tu información de pagos</p>
            <p className="mt-1 text-main text-red-800">Comprueba tu conexión e inténtalo de nuevo.</p>
            <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
            >
                <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                Reintentar
            </button>
        </div>
    );
}

export function CustomerPaymentsEmptyState() {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
            <LuReceipt className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
            <h2 className="mt-3 text-h3 text-dark">Aún no hay pagos para consultar</h2>
            <p className="mt-1 text-main text-gray-500">
                Aquí aparecerá la información cuando una orden tenga un presupuesto aprobado.
            </p>
        </div>
    );
}

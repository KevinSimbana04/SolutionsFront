import { LuFilterX, LuLoaderCircle, LuSearch } from "react-icons/lu";

import ModalShell from "@/components/ui/ModalShell";
import { ESTADOS_ORDEN, formatearEstado } from "@/features/orders/constants/orderStatus";
import type { AdminPaymentFilters } from "@/features/payments/api/payment.service";

interface AdminPaymentsFiltersFormProps {
    filters: AdminPaymentFilters;
    loading: boolean;
    dateRangeError: string;
    onFiltersChange: (filters: AdminPaymentFilters) => void;
    onSubmit: () => void;
    onSetPeriod: (period: "today" | "week" | "month") => void;
    onReset: () => void;
    onClose: () => void;
}

export default function AdminPaymentsFiltersForm({
    filters,
    loading,
    dateRangeError,
    onFiltersChange,
    onSubmit,
    onSetPeriod,
    onReset,
    onClose,
}: AdminPaymentsFiltersFormProps) {
    return (
        <ModalShell
            title="Filtrar"
            subtitle="Selecciona el período que deseas consultar."
            onClose={onClose}
            maxWidthClass="max-w-4xl"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    onSubmit();
                }}
                className="space-y-4"
                noValidate
            >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div>
                    <label htmlFor="payment-start-date" className="text-label text-dark">Desde</label>
                    <input
                        id="payment-start-date"
                        type="date"
                        value={filters.fechaInicio ?? ""}
                        max={filters.fechaFin || undefined}
                        onChange={(event) => onFiltersChange({ ...filters, fechaInicio: event.target.value })}
                        aria-invalid={Boolean(dateRangeError)}
                        aria-describedby={dateRangeError ? "payment-date-error" : undefined}
                        className={`mt-1 block w-full rounded-lg border px-3 py-2 text-main outline-none focus:ring-2 focus:ring-primary/20 ${dateRangeError ? "border-red-500" : "border-gray-300 focus:border-primary"}`}
                    />
                </div>
                <div>
                    <label htmlFor="payment-end-date" className="text-label text-dark">Hasta</label>
                    <input
                        id="payment-end-date"
                        type="date"
                        value={filters.fechaFin ?? ""}
                        min={filters.fechaInicio || undefined}
                        onChange={(event) => onFiltersChange({ ...filters, fechaFin: event.target.value })}
                        aria-invalid={Boolean(dateRangeError)}
                        aria-describedby={dateRangeError ? "payment-date-error" : undefined}
                        className={`mt-1 block w-full rounded-lg border px-3 py-2 text-main outline-none focus:ring-2 focus:ring-primary/20 ${dateRangeError ? "border-red-500" : "border-gray-300 focus:border-primary"}`}
                    />
                    {dateRangeError && (
                        <p id="payment-date-error" role="alert" className="mt-1 text-footer text-red-600">
                            {dateRangeError}
                        </p>
                    )}
                </div>
                <div>
                    <label htmlFor="payment-method-filter" className="text-label text-dark">Método de pago</label>
                    <select
                        id="payment-method-filter"
                        value={filters.metodoPago ?? ""}
                        onChange={(event) => onFiltersChange({
                            ...filters,
                            metodoPago: event.target.value === "EFECTIVO" || event.target.value === "TRANSFERENCIA"
                                ? event.target.value
                                : undefined,
                        })}
                        className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                        <option value="">Todos los métodos</option>
                        <option value="EFECTIVO">Efectivo</option>
                        <option value="TRANSFERENCIA">Transferencia bancaria</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="payment-status-filter" className="text-label text-dark">Estado del pago</label>
                    <select
                        id="payment-status-filter"
                        value={filters.estadoFinanciero ?? ""}
                        onChange={(event) => onFiltersChange({
                            ...filters,
                            estadoFinanciero: event.target.value === "PENDIENTE" || event.target.value === "PAGO_PARCIAL" || event.target.value === "PAGADO"
                                ? event.target.value
                                : undefined,
                        })}
                        className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                        <option value="">Todos los estados</option>
                        <option value="PENDIENTE">Pendiente</option>
                        <option value="PAGO_PARCIAL">Pago parcial</option>
                        <option value="PAGADO">Pagado</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="payment-order-status-filter" className="text-label text-dark">Estado de la orden</label>
                    <select
                        id="payment-order-status-filter"
                        value={filters.estadoOrden ?? ""}
                        onChange={(event) => onFiltersChange({ ...filters, estadoOrden: event.target.value || undefined })}
                        className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                        <option value="">Todos los estados</option>
                        {ESTADOS_ORDEN.map((status) => (
                            <option key={status} value={status}>{formatearEstado(status)}</option>
                        ))}
                    </select>
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="payment-search" className="text-label text-dark">Cliente u orden</label>
                    <div className="relative mt-1">
                        <LuSearch aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            id="payment-search"
                            value={filters.busqueda ?? ""}
                            onChange={(event) => onFiltersChange({ ...filters, busqueda: event.target.value })}
                            placeholder="Código OT, cédula o nombre del cliente"
                            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                </div>
            </div>
            <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2" aria-label="Periodos rápidos">
                    <button type="button" onClick={() => onSetPeriod("today")} className="rounded-lg border border-gray-300 px-3 py-2 text-main text-gray-700 hover:border-primary hover:text-primary">Hoy</button>
                    <button type="button" onClick={() => onSetPeriod("week")} className="rounded-lg border border-gray-300 px-3 py-2 text-main text-gray-700 hover:border-primary hover:text-primary">Últimos 7 días</button>
                    <button type="button" onClick={() => onSetPeriod("month")} className="rounded-lg border border-gray-300 px-3 py-2 text-main text-gray-700 hover:border-primary hover:text-primary">Este mes</button>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={onReset}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-main text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                    >
                        <LuFilterX aria-hidden="true" /> Limpiar
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2 text-main font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading
                            ? <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                            : <LuSearch aria-hidden="true" className="h-4 w-4" />}
                        Consultar
                    </button>
                </div>
            </div>
            </form>
        </ModalShell>
    );
}

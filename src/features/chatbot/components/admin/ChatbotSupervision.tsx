import { useState, type FormEvent } from "react";
import {
    LuLoaderCircle,
    LuEye,
    LuRefreshCw,
    LuSearch,
    LuTriangleAlert,
} from "react-icons/lu";
import ModalShell from "@/components/ui/ModalShell";
import { formatearFechaHora } from "@/utils/date.utils";
import { useChatbotSupervision } from "../../hooks/useChatbotSupervision";
import type {
    ChatSessionFilter,
    ChatSessionStatus,
} from "../../types/chatbot.types";
import ChatbotConversationPanel from "./ChatbotConversationPanel";
import ChatbotSessionStatusBadge from "./ChatbotSessionStatusBadge";

const STATUS_OPTIONS: Array<{
    value: ChatSessionStatus;
    label: string;
}> = [
    { value: "ATENDIDO_IA", label: "Atendido por IA" },
    { value: "TRANSFERIDO_HUMANO", label: "Transferido" },
    { value: "EN_ATENCION_HUMANA", label: "En atención humana" },
    { value: "CERRADO", label: "Cerrado" },
];

export default function ChatbotSupervision() {
    const {
        dashboard,
        selectedSessionId,
        detail,
        isLoading,
        isDetailLoading,
        error,
        detailError,
        applyFilters,
        selectSession,
        closeDetail,
        reload,
    } = useChatbotSupervision();
    const [filterDraft, setFilterDraft] = useState<ChatSessionFilter>({});
    const [page, setPage] = useState(0);
    const pageSize = 5;
    const totalPages = dashboard
        ? Math.max(Math.ceil(dashboard.sesiones.length / pageSize), 1)
        : 1;
    const currentPage = Math.min(page, totalPages - 1);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPage(0);
        void applyFilters(filterDraft);
    };

    const resetFilters = () => {
        setFilterDraft({});
        setPage(0);
        void applyFilters({});
    };

    return (
        <section className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-h1 text-dark">Supervisión del chatbot</h1>
                    <p className="mt-1 text-main text-gray-500">
                        Consulta métricas y sesiones atendidas por la IA.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void reload()}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-main font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LuRefreshCw
                        className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                        aria-hidden="true"
                    />
                    Actualizar
                </button>
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-main text-red-700"
                >
                    <LuTriangleAlert
                        className="h-5 w-5 shrink-0"
                        aria-hidden="true"
                    />
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
            >
                <div>
                    <label
                        htmlFor="chatbot-fecha-inicio"
                        className="mb-1 block text-footer font-semibold text-gray-600"
                    >
                        Desde
                    </label>
                    <input
                        id="chatbot-fecha-inicio"
                        type="date"
                        value={filterDraft.fechaInicio ?? ""}
                        onChange={(event) =>
                            setFilterDraft((current) => ({
                                ...current,
                                fechaInicio: event.target.value || undefined,
                            }))
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-main outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                </div>
                <div>
                    <label
                        htmlFor="chatbot-fecha-fin"
                        className="mb-1 block text-footer font-semibold text-gray-600"
                    >
                        Hasta
                    </label>
                    <input
                        id="chatbot-fecha-fin"
                        type="date"
                        value={filterDraft.fechaFin ?? ""}
                        onChange={(event) =>
                            setFilterDraft((current) => ({
                                ...current,
                                fechaFin: event.target.value || undefined,
                            }))
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-main outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                </div>
                <div>
                    <label
                        htmlFor="chatbot-estado"
                        className="mb-1 block text-footer font-semibold text-gray-600"
                    >
                        Estado
                    </label>
                    <select
                        id="chatbot-estado"
                        value={filterDraft.estado ?? ""}
                        onChange={(event) =>
                            setFilterDraft((current) => ({
                                ...current,
                                estado: (event.target.value ||
                                    undefined) as
                                    | ChatSessionStatus
                                    | undefined,
                            }))
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-main outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                    >
                        <option value="">Todos</option>
                        {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label
                        htmlFor="chatbot-busqueda"
                        className="mb-1 block text-footer font-semibold text-gray-600"
                    >
                        Buscar
                    </label>
                    <div className="relative">
                        <LuSearch
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                            aria-hidden="true"
                        />
                        <input
                            id="chatbot-busqueda"
                            type="search"
                            value={filterDraft.busqueda ?? ""}
                            onChange={(event) =>
                                setFilterDraft((current) => ({
                                    ...current,
                                    busqueda:
                                        event.target.value || undefined,
                                }))
                            }
                            placeholder="Cliente, código..."
                            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-main outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>
                </div>
                <div className="flex items-end gap-2">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="rounded-lg bg-primary px-4 py-2 text-main font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Filtrar
                    </button>
                    <button
                        type="button"
                        onClick={resetFilters}
                        disabled={isLoading}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-main font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Limpiar
                    </button>
                </div>
            </form>

            {isLoading && !dashboard ? (
                <div className="flex min-h-52 items-center justify-center text-gray-500">
                    <LuLoaderCircle
                        className="h-6 w-6 animate-spin text-primary"
                        aria-hidden="true"
                    />
                    <span className="ml-2 text-main">
                        Cargando supervisión...
                    </span>
                </div>
            ) : dashboard ? (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                        <MetricCard
                            label="Sesiones"
                            value={dashboard.totalSesiones}
                        />
                        <MetricCard
                            label="Resueltas por IA"
                            value={dashboard.resueltasPorIa}
                        />
                        <MetricCard
                            label="Transferidas"
                            value={dashboard.transferidasAHumano}
                        />
                        <MetricCard
                            label="Resolución IA"
                            value={`${dashboard.tasaResolucionIa.toFixed(2)}%`}
                        />
                        <MetricCard
                            label="Transferencia"
                            value={`${dashboard.tasaTransferencia.toFixed(2)}%`}
                        />
                    </div>

                    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-5 py-4">
                            <h2 className="text-h3 text-dark">
                                Sesiones encontradas
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] text-left">
                                <thead className="bg-gray-50 text-table uppercase text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3">Cliente</th>
                                        <th className="px-5 py-3">Estado</th>
                                        <th className="px-5 py-3">Último mensaje</th>
                                        <th className="px-5 py-3">Mensajes</th>
                                        <th className="px-5 py-3">Ticket</th>
                                        <th className="px-5 py-3 text-center">
                                            Acciones
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-main">
                                    {dashboard.sesiones.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-5 py-10 text-center text-gray-500"
                                            >
                                                No se encontraron sesiones.
                                            </td>
                                        </tr>
                                    ) : (
                                        dashboard.sesiones
                                            .slice(
                                                currentPage * pageSize,
                                                (currentPage + 1) * pageSize,
                                            )
                                            .map((session) => (
                                            <tr
                                                key={session.sesionId}
                                                className="hover:bg-blue-50/40"
                                            >
                                                <td className="px-5 py-4 font-medium text-dark">
                                                    {session.clienteNombre ||
                                                        "Cliente público"}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <ChatbotSessionStatusBadge
                                                        status={session.estado}
                                                    />
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {formatearFechaHora(
                                                        session.fechaUltimoMensaje,
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {session.totalMensajes}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {session.codigoTicket ||
                                                        "Sin ticket"}
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            void selectSession(
                                                                session.sesionId,
                                                            )
                                                        }
                                                        title="Ver conversación en tiempo real"
                                                        aria-label={`Ver conversación de ${session.clienteNombre || "cliente público"}`}
                                                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-blue-50 hover:text-primary"
                                                    >
                                                        <LuEye
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                </td>
                                            </tr>
                                            ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4 text-main text-gray-600">
                            <span>
                                {dashboard.totalSesiones} sesiones en total
                            </span>
                            <div className="flex items-center gap-3">
                                <span>
                                    Página {currentPage + 1} de {totalPages}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage(
                                            Math.max(currentPage - 1, 0),
                                        )
                                    }
                                    disabled={isLoading || currentPage === 0}
                                    className="rounded-lg border border-gray-300 px-3 py-1.5 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Anterior
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage(currentPage + 1)
                                    }
                                    disabled={
                                        isLoading ||
                                        (currentPage + 1) * pageSize >=
                                            dashboard.sesiones.length
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-1.5 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Siguiente
                                </button>
                            </div>
                        </div>
                    </section>

                    {selectedSessionId !== null && (
                        <ModalShell
                            title="Detalle de sesión"
                            subtitle={
                                detail?.codigoSesion
                                    ? `Sesión ${detail.codigoSesion}`
                                    : undefined
                            }
                            onClose={closeDetail}
                            maxWidthClass="max-w-3xl"
                            hideHeader
                            disableScroll
                        >
                            <ChatbotConversationPanel
                                detail={detail}
                                isLoading={isDetailLoading}
                                error={detailError}
                            />
                        </ModalShell>
                    )}
                </>
            ) : null}
        </section>
    );
}

interface MetricCardProps {
    label: string;
    value: number | string;
}

function MetricCard({ label, value }: MetricCardProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-footer font-semibold uppercase tracking-wide text-gray-500">
                {label}
            </p>
            <p className="mt-2 text-h1 text-dark">{value}</p>
        </div>
    );
}

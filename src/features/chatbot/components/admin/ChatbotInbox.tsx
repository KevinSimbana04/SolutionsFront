import {
    LuLoaderCircle,
    LuMessageCircle,
    LuRefreshCw,
    LuTriangleAlert,
} from "react-icons/lu";
import { formatearFechaHora } from "@/utils/date.utils";
import { useChatbotInbox } from "../../hooks/useChatbotInbox";
import ChatbotConversationPanel from "./ChatbotConversationPanel";
import ChatbotSessionStatusBadge from "./ChatbotSessionStatusBadge";

export default function ChatbotInbox() {
    const {
        sessions,
        selectedSessionId,
        detail,
        isLoading,
        isDetailLoading,
        isSending,
        isClosing,
        error,
        detailError,
        streamStatus,
        selectSession,
        respond,
        closeSession,
        reload,
    } = useChatbotInbox();

    return (
        <section className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-h1 text-dark">Bandeja del chatbot</h1>
                    <p className="mt-1 text-main text-gray-500">
                        Atiende las conversaciones transferidas por la IA.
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

            <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                        <h2 className="text-h3 text-dark">Conversaciones</h2>
                        <span
                            className={`inline-flex items-center gap-1.5 text-footer ${
                                streamStatus === "connected"
                                    ? "text-green-700"
                                    : streamStatus === "disconnected"
                                      ? "text-amber-700"
                                      : "text-gray-500"
                            }`}
                        >
                            <span
                                className={`h-2 w-2 rounded-full ${
                                    streamStatus === "connected"
                                        ? "bg-green-500"
                                        : streamStatus === "disconnected"
                                          ? "bg-amber-500"
                                          : "bg-gray-400"
                                }`}
                            />
                            {streamStatus === "connected"
                                ? "En vivo"
                                : streamStatus === "disconnected"
                                  ? "Reconectando"
                                  : "Conectando"}
                        </span>
                    </div>

                    <div className="max-h-[640px] overflow-y-auto">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-16 text-gray-500">
                                <LuLoaderCircle
                                    className="h-5 w-5 animate-spin text-primary"
                                    aria-hidden="true"
                                />
                                <span className="ml-2 text-main">
                                    Cargando bandeja...
                                </span>
                            </div>
                        ) : sessions.length === 0 ? (
                            <p className="px-5 py-12 text-center text-main text-gray-500">
                                No hay conversaciones pendientes.
                            </p>
                        ) : (
                            sessions.map((session) => (
                                <button
                                    key={session.sesionId}
                                    type="button"
                                    onClick={() =>
                                        selectSession(session.sesionId)
                                    }
                                    className={`w-full border-b border-gray-100 px-4 py-4 text-left transition-colors ${
                                        selectedSessionId === session.sesionId
                                            ? "bg-blue-50"
                                            : "hover:bg-gray-50"
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-main font-semibold text-dark">
                                                {session.clienteNombre ||
                                                    "Cliente público"}
                                            </p>
                                            <p className="mt-1 text-footer text-gray-500">
                                                {formatearFechaHora(
                                                    session.fechaUltimoMensaje,
                                                )}
                                            </p>
                                        </div>
                                        <ChatbotSessionStatusBadge
                                            status={session.estado}
                                        />
                                        <span
                                            title="Acceder al chat"
                                            aria-label={`Acceder al chat de ${session.clienteNombre || "cliente público"}`}
                                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                                        >
                                            <LuMessageCircle
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    </div>
                                    <p className="mt-2 text-footer text-gray-500">
                                        {session.totalMensajes} mensaje
                                        {session.totalMensajes === 1 ? "" : "s"}
                                    </p>
                                </button>
                            ))
                        )}
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <ChatbotConversationPanel
                        detail={detail}
                        isLoading={isDetailLoading}
                        isSending={isSending}
                        isClosing={isClosing}
                        error={detailError}
                        onSend={respond}
                        onClose={() => void closeSession()}
                    />
                </section>
            </div>
        </section>
    );
}

import { LuCircleX, LuLoaderCircle } from "react-icons/lu";
import type { ChatSessionDetail } from "../../types/chatbot.types";
import ChatInput from "../ChatInput";
import ChatMessageList from "../ChatMessageList";

interface ChatbotConversationPanelProps {
    detail: ChatSessionDetail | null;
    isLoading: boolean;
    isSending?: boolean;
    isClosing?: boolean;
    error?: string | null;
    onSend?: (content: string) => Promise<boolean>;
    onClose?: () => void;
}

export default function ChatbotConversationPanel({
    detail,
    isLoading,
    isSending = false,
    isClosing = false,
    error,
    onSend,
    onClose,
}: ChatbotConversationPanelProps) {
    if (isLoading) {
        return (
            <div className="flex min-h-96 items-center justify-center text-gray-500">
                <LuLoaderCircle
                    className="h-6 w-6 animate-spin text-primary"
                    aria-hidden="true"
                />
                <span className="ml-2 text-main">Cargando conversación...</span>
            </div>
        );
    }

    if (!detail) {
        return (
            <div className="flex min-h-96 items-center justify-center px-6 text-center text-main text-gray-500">
                Selecciona una sesión para ver su conversación.
            </div>
        );
    }

    const isClosed = detail.estado === "CERRADO";

    return (
        <div className="flex h-[560px] flex-col">
            <div className="border-b border-gray-200 px-5 py-4 text-left">
                <div>
                    <h3 className="text-h3 text-dark">
                        {detail.clienteNombre || "Cliente público"}
                    </h3>
                    <p className="mt-1 text-footer text-gray-500">
                        Sesión {detail.codigoSesion}
                    </p>
                    {detail.motivoTransferencia && (
                        <p className="mt-1 text-footer text-amber-700">
                            Motivo: {detail.motivoTransferencia}
                        </p>
                    )}
                </div>

                {onClose && !isClosed && (
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isClosing}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-footer font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <LuCircleX className="h-4 w-4" aria-hidden="true" />
                        {isClosing ? "Cerrando..." : "Cerrar sesión"}
                    </button>
                )}
            </div>

            {error && (
                <p
                    role="alert"
                    className="border-b border-red-100 bg-red-50 px-5 py-2 text-footer text-red-700"
                >
                    {error}
                </p>
            )}

            <div className="min-h-0 flex-1">
                <ChatMessageList
                    messages={detail.mensajes}
                    isInitializing={false}
                    isSending={isSending}
                    sendingLabel="Enviando respuesta..."
                />
            </div>

            {onSend && (
                <ChatInput
                    disabled={isClosed}
                    isSending={isSending}
                    onSend={onSend}
                />
            )}
        </div>
    );
}

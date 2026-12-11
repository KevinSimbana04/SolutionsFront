import {
    LuCircleCheck,
    LuLoaderCircle,
    LuTriangleAlert,
} from "react-icons/lu";
import type {
    ChatbotStatus,
    ChatStreamStatus,
} from "../types/chatbot.types";

interface ChatStatusBannerProps {
    status: ChatbotStatus;
    streamStatus: ChatStreamStatus;
    error: string | null;
    onRetry: () => void;
    onNewConversation: () => void;
}

export default function ChatStatusBanner({
    status,
    streamStatus,
    error,
    onRetry,
    onNewConversation,
}: ChatStatusBannerProps) {
    if (error) {
        return (
            <div
                role="alert"
                className="flex items-start gap-2 border-b border-red-100 bg-red-50 px-4 py-2.5 text-footer text-red-700"
            >
                <LuTriangleAlert
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                />
                <div className="flex-1">
                    <p>{error}</p>
                    {status === "error" && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="mt-1 font-semibold underline"
                        >
                            Reintentar
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (status === "closed") {
        return (
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-footer text-gray-600">
                <span>Esta conversación fue cerrada.</span>
                <button
                    type="button"
                    onClick={onNewConversation}
                    className="font-semibold text-primary hover:text-primary-hover"
                >
                    Nueva conversación
                </button>
            </div>
        );
    }

    if (
        status === "human" &&
        (streamStatus === "idle" || streamStatus === "connecting")
    ) {
        return (
            <div className="flex items-center gap-2 border-b border-blue-100 bg-blue-50 px-4 py-2.5 text-footer text-primary">
                <LuLoaderCircle
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                />
                Conectando con un asesor...
            </div>
        );
    }

    if (status === "human" && streamStatus === "connected") {
        return (
            <div className="flex items-center gap-2 border-b border-green-100 bg-green-50 px-4 py-2.5 text-footer text-green-700">
                <LuCircleCheck
                    className="h-4 w-4"
                    aria-hidden="true"
                />
                Conectado con un asesor humano.
            </div>
        );
    }

    if (status === "human" && streamStatus === "disconnected") {
        return (
            <div
                role="status"
                className="flex items-center gap-2 border-b border-amber-100 bg-amber-50 px-4 py-2.5 text-footer text-amber-800"
            >
                <LuTriangleAlert
                    className="h-4 w-4"
                    aria-hidden="true"
                />
                La conexión con el asesor se interrumpió. Se intentará reconectar.
            </div>
        );
    }

    return null;
}

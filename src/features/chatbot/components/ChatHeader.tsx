import { LuCircleX, LuMinus } from "react-icons/lu";
import type { ChatbotStatus } from "../types/chatbot.types";

interface ChatHeaderProps {
    status: ChatbotStatus;
    isClosing: boolean;
    onMinimize: () => void;
    onEndConversation: () => void;
}

const STATUS_LABELS: Record<ChatbotStatus, string> = {
    idle: "Chat de soporte",
    initializing: "Iniciando conversación",
    ready: "Asistente virtual",
    human: "Atención humana",
    closed: "Conversación cerrada",
    error: "Servicio no disponible",
};

export default function ChatHeader({
    status,
    isClosing,
    onMinimize,
    onEndConversation,
}: ChatHeaderProps) {
    const canEndConversation =
        status !== "closed" &&
        status !== "idle" &&
        status !== "initializing" &&
        status !== "error";

    return (
        <header className="flex items-center justify-between bg-primary px-4 py-3 text-white">
            <div>
                <p className="text-h3">Soporte Int-Solutions</p>
                <p className="mt-0.5 text-footer text-blue-100">
                    {STATUS_LABELS[status]}
                </p>
            </div>
            <div className="flex items-center gap-1">
                {canEndConversation && (
                    <button
                        type="button"
                        onClick={onEndConversation}
                        disabled={isClosing}
                        aria-label="Finalizar conversación"
                        title="Finalizar conversación"
                        className="rounded-md p-2 text-blue-100 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <LuCircleX className="h-5 w-5" />
                    </button>
                )}
                <button
                    type="button"
                    onClick={onMinimize}
                    aria-label="Minimizar chat"
                    title="Minimizar chat"
                    className="rounded-md p-2 text-blue-100 hover:bg-white/10 hover:text-white"
                >
                    <LuMinus className="h-5 w-5" />
                </button>
            </div>
        </header>
    );
}

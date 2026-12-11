import type { ChatSessionStatus } from "../../types/chatbot.types";

interface ChatbotSessionStatusBadgeProps {
    status: ChatSessionStatus;
}

const STATUS_LABELS: Record<ChatSessionStatus, string> = {
    ATENDIDO_IA: "Atendido por IA",
    TRANSFERIDO_HUMANO: "Transferido",
    EN_ATENCION_HUMANA: "En atención",
    CERRADO: "Cerrado",
};

const STATUS_CLASSES: Record<ChatSessionStatus, string> = {
    ATENDIDO_IA: "bg-blue-100 text-blue-700",
    TRANSFERIDO_HUMANO: "bg-amber-100 text-amber-800",
    EN_ATENCION_HUMANA: "bg-green-100 text-green-700",
    CERRADO: "bg-gray-200 text-gray-600",
};

export default function ChatbotSessionStatusBadge({
    status,
}: ChatbotSessionStatusBadgeProps) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLASSES[status]}`}
        >
            {STATUS_LABELS[status]}
        </span>
    );
}

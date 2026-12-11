import {
    LuBot,
    LuHeadphones,
    LuUserRound,
} from "react-icons/lu";
import type { ChatMessageResponse } from "../types/chatbot.types";

interface ChatMessageBubbleProps {
    message: ChatMessageResponse;
}

function formatTime(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("es-EC", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

export default function ChatMessageBubble({
    message,
}: ChatMessageBubbleProps) {
    const isCustomer = message.remitente === "CLIENTE";
    const isAdvisor = message.remitente === "ADMINISTRATIVO";

    return (
        <article
            className={`flex gap-2 ${isCustomer ? "justify-end" : "justify-start"}`}
        >
            {!isCustomer && (
                <span
                    className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        isAdvisor
                            ? "bg-green-100 text-green-700"
                            : "bg-primary/10 text-primary"
                    }`}
                    aria-hidden="true"
                >
                    {isAdvisor ? (
                        <LuHeadphones className="h-4 w-4" />
                    ) : (
                        <LuBot className="h-4 w-4" />
                    )}
                </span>
            )}

            <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
                    isCustomer
                        ? "rounded-br-sm bg-primary text-white"
                        : isAdvisor
                          ? "rounded-bl-sm bg-green-50 text-green-950"
                          : "rounded-bl-sm bg-gray-100 text-dark"
                }`}
            >
                {!isCustomer && (
                    <p
                        className={`mb-1 text-footer font-semibold ${
                            isAdvisor ? "text-green-700" : "text-primary"
                        }`}
                    >
                        {isAdvisor ? "Asesor" : "Asistente virtual"}
                    </p>
                )}
                <p className="whitespace-pre-wrap break-words text-main">
                    {message.contenido}
                </p>
                <div
                    className={`mt-1 flex items-center gap-1 text-footer ${
                        isCustomer ? "justify-end text-blue-100" : "text-gray-500"
                    }`}
                >
                    {isCustomer && <LuUserRound className="h-3 w-3" />}
                    <time dateTime={message.fechaEnvio}>
                        {formatTime(message.fechaEnvio)}
                    </time>
                </div>
            </div>
        </article>
    );
}

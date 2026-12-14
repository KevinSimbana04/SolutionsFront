import { useLayoutEffect, useRef } from "react";
import { LuLoaderCircle } from "react-icons/lu";
import type { ChatMessageResponse } from "../types/chatbot.types";
import ChatMessageBubble from "./ChatMessageBubble";

interface ChatMessageListProps {
    messages: ChatMessageResponse[];
    isInitializing: boolean;
    isSending: boolean;
    sendingLabel?: string;
}

export default function ChatMessageList({
    messages,
    isInitializing,
    isSending,
    sendingLabel = "El asistente está respondiendo...",
}: ChatMessageListProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        container.scrollTop = container.scrollHeight;
    }, [isSending, messages]);

    if (isInitializing) {
        return (
            <div className="flex h-full items-center justify-center text-gray-500">
                <LuLoaderCircle
                    className="h-6 w-6 animate-spin text-primary"
                    aria-hidden="true"
                />
                <span className="ml-2 text-main">
                    Iniciando conversación...
                </span>
            </div>
        );
    }

    return (
        <div
            ref={scrollContainerRef}
            aria-live="polite"
            aria-busy={isSending}
            className="h-full overflow-y-auto px-4 py-4"
        >
            {messages.length === 0 ? (
                <p className="text-center text-main text-gray-500">
                    Escribe tu consulta para comenzar.
                </p>
            ) : (
                <div className="space-y-3">
                    {messages.map((message) => (
                        <ChatMessageBubble
                            key={message.mensajeId}
                            message={message}
                        />
                    ))}
                </div>
            )}

            {isSending && (
                <div className="mt-3 flex items-center gap-2 text-footer text-gray-500">
                    <LuLoaderCircle
                        className="h-4 w-4 animate-spin text-primary"
                        aria-hidden="true"
                    />
                    <span>{sendingLabel}</span>
                </div>
            )}
        </div>
    );
}
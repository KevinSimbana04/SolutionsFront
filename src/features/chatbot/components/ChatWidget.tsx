import { useState } from "react";
import { LuMessageCircle } from "react-icons/lu";
import { useAuthStore } from "@/store/authStore";
import { useChatbot } from "../hooks/useChatbot";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";
import ChatQuickActions from "./ChatQuickActions";
import ChatStatusBanner from "./ChatStatusBanner";

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const role = useAuthStore((state) => state.user?.role);
    const {
        session,
        messages,
        status,
        streamStatus,
        error,
        isSending,
        isClosing,
        sendMessage,
        closeSession,
        startNewSession,
        retry,
    } = useChatbot(isOpen);

    if (role && role !== "CLIENTE") return null;

    const isInitializing = status === "initializing";
    const isClosed = status === "closed";
    const canUseChat =
        session !== null &&
        !isClosed &&
        !isInitializing &&
        status !== "error";

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {!isOpen ? (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Abrir chat de soporte"
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform hover:scale-105 hover:bg-primary-hover"
                >
                    <LuMessageCircle className="h-7 w-7" aria-hidden="true" />
                </button>
            ) : (
                <section
                    role="dialog"
                    aria-label="Chat de soporte"
                    className="flex h-[min(640px,calc(100vh-2rem))] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl"
                >
                    <ChatHeader
                        status={status}
                        isClosing={isClosing}
                        onMinimize={() => setIsOpen(false)}
                        onEndConversation={() => void closeSession()}
                    />

                    <ChatStatusBanner
                        status={status}
                        streamStatus={streamStatus}
                        error={error}
                        onRetry={() => void retry()}
                        onNewConversation={() => void startNewSession()}
                    />

                    <div className="min-h-0 flex-1">
                        <ChatMessageList
                            messages={messages}
                            isInitializing={isInitializing}
                            isSending={isSending}
                        />
                    </div>

                    {status === "ready" && (
                        <ChatQuickActions
                            disabled={!canUseChat || isSending}
                            onTransfer={() => void sendMessage("4")}
                        />
                    )}

                    <ChatInput
                        disabled={!canUseChat}
                        isSending={isSending}
                        onSend={sendMessage}
                    />
                </section>
            )}
        </div>
    );
}
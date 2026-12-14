import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { chatbotService } from "../api/chatbot.service";
import { useAuthStore } from "@/store/authStore";
import type {
    ChatbotStatus,
    ChatMessageResponse,
    ChatSessionDetail,
    ChatStreamStatus,
} from "../types/chatbot.types";

const CHAT_SESSION_STORAGE_KEY = "int-solutions-chatbot-session";

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ mensaje?: string; message?: string }>(error)) {
        return (
            error.response?.data?.mensaje ??
            error.response?.data?.message ??
            "No se pudo completar la operación. Intenta nuevamente."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "No se pudo completar la operación. Intenta nuevamente.";
}

function isAlreadyClosedError(error: unknown): boolean {
    const message = getErrorMessage(error).toLowerCase();

    return (
        message.includes("ya se encontraba cerrada") ||
        message.includes("ya está cerrada")
    );
}

function isMissingSessionError(error: unknown): boolean {
    if (isAxiosError(error)) {
        return error.response?.status === 404;
    }

    return getErrorMessage(error)
        .toLowerCase()
        .includes("sesión de chat no encontrada");
}

function getStatusFromSession(session: ChatSessionDetail): ChatbotStatus {
    if (session.estado === "CERRADO") return "closed";

    if (
        session.estado === "TRANSFERIDO_HUMANO" ||
        session.estado === "EN_ATENCION_HUMANA"
    ) {
        return "human";
    }

    return "ready";
}

function mergeMessages(
    currentMessages: ChatMessageResponse[],
    incomingMessages: ChatMessageResponse[],
): ChatMessageResponse[] {
    const messagesById = new Map(
        currentMessages.map((message) => [message.mensajeId, message]),
    );

    incomingMessages.forEach((message) => {
        messagesById.set(message.mensajeId, message);
    });

    return [...messagesById.values()].sort(
        (left, right) =>
            new Date(left.fechaEnvio).getTime() -
            new Date(right.fechaEnvio).getTime(),
    );
}

export function useChatbot(isOpen: boolean) {
    const [session, setSession] = useState<ChatSessionDetail | null>(null);
    const [messages, setMessages] = useState<ChatMessageResponse[]>([]);
    const [status, setStatus] = useState<ChatbotStatus>("idle");
    const [streamStatus, setStreamStatus] =
        useState<ChatStreamStatus>("idle");
    const [error, setError] = useState<string | null>(null);
    const [isSending, setIsSending] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const initializedRef = useRef(false);
    const userId = useAuthStore((state) => state.user?.id ?? null);
    const prevUserIdRef = useRef<number | null>(userId);

    const initialize = useCallback(async () => {
        setStatus("initializing");
        setError(null);
        setStreamStatus("idle");

        try {
            const savedCode = sessionStorage.getItem(CHAT_SESSION_STORAGE_KEY);
            let detail: ChatSessionDetail;

            if (savedCode) {
                try {
                    detail = await chatbotService.obtenerSesion(savedCode);
                } catch (loadError) {
                    if (!isMissingSessionError(loadError)) {
                        throw loadError;
                    }

                    sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
                    detail = await chatbotService.iniciarSesion();
                }
            } else {
                detail = await chatbotService.iniciarSesion();
            }

            sessionStorage.setItem(
                CHAT_SESSION_STORAGE_KEY,
                detail.codigoSesion,
            );
            setSession(detail);
            setMessages(detail.mensajes);
            setStatus(getStatusFromSession(detail));
        } catch (initializeError) {
            setStatus("error");
            setError(getErrorMessage(initializeError));
        }
    }, []);

    useEffect(() => {
        if (!isOpen || initializedRef.current) return;

        initializedRef.current = true;
        void initialize();
    }, [initialize, isOpen]);

    useEffect(() => {
        if (prevUserIdRef.current === userId) return;
        prevUserIdRef.current = userId;

        initializedRef.current = false;
        setSession(null);
        setMessages([]);
        setStatus("idle");
        setStreamStatus("idle");
        setError(null);

        if (isOpen) {
            initializedRef.current = true;
            void initialize();
        }
    }, [initialize, isOpen, userId]);

    useEffect(() => {
        if (
            !session ||
            (session.estado !== "TRANSFERIDO_HUMANO" &&
                session.estado !== "EN_ATENCION_HUMANA")
        ) {
            return;
        }

        const eventSource = chatbotService.suscribirseAlStream(
            session.codigoSesion,
        );

        const handleOpen = () => setStreamStatus("connected");
        const handleError = () => setStreamStatus("disconnected");
        const handleMessage = (event: Event) => {
            const messageEvent = event as MessageEvent<string>;

            try {
                const message = JSON.parse(
                    messageEvent.data,
                ) as ChatMessageResponse;
                setMessages((currentMessages) =>
                    mergeMessages(currentMessages, [message]),
                );
            } catch {
                setError("El servidor envió un mensaje de chat inválido.");
            }
        };

        eventSource.addEventListener("open", handleOpen);
        eventSource.addEventListener("error", handleError);
        eventSource.addEventListener("nuevo-mensaje", handleMessage);

        return () => {
            eventSource.removeEventListener("open", handleOpen);
            eventSource.removeEventListener("error", handleError);
            eventSource.removeEventListener("nuevo-mensaje", handleMessage);
            eventSource.close();
        };
    }, [session]);

    const sendMessage = useCallback(
        async (content: string): Promise<boolean> => {
            const trimmedContent = content.trim();

            if (!trimmedContent) {
                setError("El mensaje no puede estar vacío.");
                return false;
            }

            if (trimmedContent.length > 500) {
                setError("El mensaje no puede superar los 500 caracteres.");
                return false;
            }

            if (!session || isSending || session.estado === "CERRADO") {
                setError("No hay una conversación activa.");
                return false;
            }

            const temporaryId = -Date.now();
            const optimisticMessage: ChatMessageResponse = {
                mensajeId: temporaryId,
                remitente: "CLIENTE",
                contenido: trimmedContent,
                fechaEnvio: new Date().toISOString(),
            };

            setError(null);
            setIsSending(true);
            setMessages((currentMessages) =>
                mergeMessages(currentMessages, [optimisticMessage]),
            );

            try {
                const response = await chatbotService.enviarMensaje(
                    session.codigoSesion,
                    { contenido: trimmedContent },
                );

                setMessages((currentMessages) => {
                    const withoutTemporaryMessage = currentMessages.filter(
                        (message) => message.mensajeId !== temporaryId,
                    );

                    if (response.remitente === "CLIENTE") {
                        return mergeMessages(withoutTemporaryMessage, [
                            response,
                        ]);
                    }

                    return mergeMessages(
                        [
                            ...withoutTemporaryMessage,
                            optimisticMessage,
                        ],
                        [response],
                    );
                });

                try {
                    const refreshedSession =
                        await chatbotService.obtenerSesion(
                            session.codigoSesion,
                        );
                    setSession(refreshedSession);
                    setMessages((currentMessages) =>
                        mergeMessages(
                            currentMessages.filter(
                                (message) =>
                                    message.mensajeId !== temporaryId,
                            ),
                            refreshedSession.mensajes,
                        ),
                    );
                    setStatus(getStatusFromSession(refreshedSession));
                } catch (refreshError) {
                    setError(
                        `Mensaje enviado, pero no se pudo actualizar la conversación. ${getErrorMessage(refreshError)}`,
                    );
                }

                return true;
            } catch (sendError) {
                setMessages((currentMessages) =>
                    currentMessages.filter(
                        (message) => message.mensajeId !== temporaryId,
                    ),
                );

                if (isAlreadyClosedError(sendError)) {
                    sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
                    setSession({
                        ...session,
                        estado: "CERRADO",
                        fechaCierre:
                            session.fechaCierre ?? new Date().toISOString(),
                    });
                    setError(null);
                    setStatus("closed");
                    setStreamStatus("idle");
                } else {
                    setError(getErrorMessage(sendError));
                }

                return false;
            } finally {
                setIsSending(false);
            }
        },
        [isSending, session],
    );

    const closeSession = useCallback(async () => {
        if (!session || session.estado === "CERRADO" || isClosing) return;

        setError(null);
        setIsClosing(true);

        try {
            const detail = await chatbotService.cerrarSesion(
                session.codigoSesion,
            );
            sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
            setSession(detail);
            setMessages(detail.mensajes);
            setStatus("closed");
            setStreamStatus("idle");
        } catch (closeError) {
            if (isAlreadyClosedError(closeError)) {
                sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
                setSession({
                    ...session,
                    estado: "CERRADO",
                    fechaCierre:
                        session.fechaCierre ?? new Date().toISOString(),
                });
                setStatus("closed");
                setStreamStatus("idle");
            } else {
                setError(getErrorMessage(closeError));
            }
        } finally {
            setIsClosing(false);
        }
    }, [isClosing, session]);

    const startNewSession = useCallback(async () => {
        sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
        setSession(null);
        setMessages([]);
        setStreamStatus("idle");
        await initialize();
    }, [initialize]);

    return {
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
        retry: initialize,
    };
}
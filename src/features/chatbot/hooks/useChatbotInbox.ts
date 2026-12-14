import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { chatbotService } from "../api/chatbot.service";
import type {
    ChatMessageResponse,
    ChatSessionDetail,
    ChatSessionSummary,
    ChatStreamStatus,
} from "../types/chatbot.types";

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ mensaje?: string; message?: string }>(error)) {
        return (
            error.response?.data?.mensaje ??
            error.response?.data?.message ??
            "No se pudo completar la operación."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "No se pudo completar la operación.";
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

export function useChatbotInbox() {
    const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
    const [selectedSessionId, setSelectedSessionId] = useState<number | null>(
        null,
    );
    const [detail, setDetail] = useState<ChatSessionDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [detailError, setDetailError] = useState<string | null>(null);
    const [streamStatus, setStreamStatus] =
        useState<ChatStreamStatus>("idle");
    const selectedSessionIdRef = useRef<number | null>(null);
    const detailCodigoSesion = detail?.codigoSesion;
    const detailEstado = detail?.estado;

    const loadInbox = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await chatbotService.listarBandeja();
            setSessions(response);
            const currentId = selectedSessionIdRef.current;
            const nextId =
                currentId &&
                response.some((session) => session.sesionId === currentId)
                    ? currentId
                    : (response[0]?.sesionId ?? null);
            selectedSessionIdRef.current = nextId;
            setSelectedSessionId(nextId);
            if (nextId === null) setDetail(null);
        } catch (loadError) {
            setError(getErrorMessage(loadError));
        } finally {
            setIsLoading(false);
        }
    }, []);

    const loadDetail = useCallback(async (sesionId: number) => {
        setIsDetailLoading(true);
        setDetailError(null);

        try {
            const response =
                await chatbotService.obtenerDetalleSesion(sesionId);
            setDetail(response);
        } catch (loadError) {
            setDetail(null);
            setDetailError(getErrorMessage(loadError));
        } finally {
            setIsDetailLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            void loadInbox();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [loadInbox]);

    useEffect(() => {
        selectedSessionIdRef.current = selectedSessionId;

        if (selectedSessionId === null) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            void loadDetail(selectedSessionId);
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [loadDetail, selectedSessionId]);

    useEffect(() => {
        let retryTimeoutId: number | undefined;
        let unsubscribe: (() => void) | undefined;

        const connect = () => {
            setStreamStatus("connecting");
            unsubscribe = chatbotService.suscribirseAlBandeja(
                (event) => {
                    void loadInbox();
                    if (selectedSessionIdRef.current === event.sesionId) {
                        void loadDetail(event.sesionId);
                    }
                },
                (streamError) => {
                    setStreamStatus("disconnected");
                    setError(streamError.message);
                    retryTimeoutId = window.setTimeout(connect, 3000);
                },
                () => setStreamStatus("connected"),
            );
        };

        connect();

        return () => {
            unsubscribe?.();
            if (retryTimeoutId !== undefined) {
                window.clearTimeout(retryTimeoutId);
            }
        };
    }, [loadDetail, loadInbox]);

    useEffect(() => {
        if (
            !detailCodigoSesion ||
            (detailEstado !== "TRANSFERIDO_HUMANO" &&
                detailEstado !== "EN_ATENCION_HUMANA")
        ) {
            return;
        }

        const eventSource = chatbotService.suscribirseAlStream(
            detailCodigoSesion,
        );

        const handleMessage = (event: Event) => {
            const messageEvent = event as MessageEvent<string>;

            try {
                const message = JSON.parse(
                    messageEvent.data,
                ) as ChatMessageResponse;
                setDetail((currentDetail) =>
                    currentDetail
                        ? {
                              ...currentDetail,
                              mensajes: mergeMessages(
                                  currentDetail.mensajes,
                                  [message],
                              ),
                          }
                        : currentDetail,
                );
            } catch {
                setDetailError(
                    "El servidor envió un mensaje de chat inválido.",
                );
            }
        };

        eventSource.addEventListener("nuevo-mensaje", handleMessage);

        return () => {
            eventSource.removeEventListener(
                "nuevo-mensaje",
                handleMessage,
            );
            eventSource.close();
        };
    }, [detailCodigoSesion, detailEstado]);

    const selectSession = useCallback((sesionId: number) => {
        setSelectedSessionId(sesionId);
        setDetail(null);
        setDetailError(null);
    }, []);

    const respond = useCallback(
        async (content: string): Promise<boolean> => {
            const trimmedContent = content.trim();

            if (!trimmedContent) {
                setDetailError("El mensaje no puede estar vacío.");
                return false;
            }

            if (trimmedContent.length > 500) {
                setDetailError(
                    "El mensaje no puede superar los 500 caracteres.",
                );
                return false;
            }

            if (selectedSessionId === null || isSending) return false;

            setIsSending(true);
            setDetailError(null);

            try {
                const response = await chatbotService.responderSesion(
                    selectedSessionId,
                    { contenido: trimmedContent },
                );
                setDetail((currentDetail) =>
                    currentDetail
                        ? {
                              ...currentDetail,
                              estado: "EN_ATENCION_HUMANA",
                              mensajes: mergeMessages(
                                  currentDetail.mensajes,
                                  [response],
                              ),
                          }
                        : currentDetail,
                );
                await loadDetail(selectedSessionId);
                await loadInbox();
                return true;
            } catch (sendError) {
                setDetailError(getErrorMessage(sendError));
                return false;
            } finally {
                setIsSending(false);
            }
        },
        [isSending, loadDetail, loadInbox, selectedSessionId],
    );

    const closeSession = useCallback(async () => {
        if (selectedSessionId === null || isClosing) return;

        setIsClosing(true);
        setDetailError(null);

        try {
            const response =
                await chatbotService.cerrarSesionAdministrativa(
                    selectedSessionId,
                );
            setDetail(response);
            await loadInbox();
        } catch (closeError) {
            setDetailError(getErrorMessage(closeError));
        } finally {
            setIsClosing(false);
        }
    }, [isClosing, loadInbox, selectedSessionId]);

    return {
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
        reload: loadInbox,
    };
}

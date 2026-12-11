import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { chatbotService } from "../api/chatbot.service";
import type {
    ChatMetricsDashboard,
    ChatMessageResponse,
    ChatSessionDetail,
    ChatSessionFilter,
} from "../types/chatbot.types";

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

function getErrorMessage(error: unknown): string {
    if (isAxiosError<{ mensaje?: string; message?: string }>(error)) {
        return (
            error.response?.data?.mensaje ??
            error.response?.data?.message ??
            "No se pudo cargar la supervisión."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "No se pudo cargar la supervisión.";
}

export function useChatbotSupervision() {
    const [filters, setFilters] = useState<ChatSessionFilter>({});
    const [dashboard, setDashboard] =
        useState<ChatMetricsDashboard | null>(null);
    const [selectedSessionId, setSelectedSessionId] = useState<number | null>(
        null,
    );
    const [detail, setDetail] = useState<ChatSessionDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [detailError, setDetailError] = useState<string | null>(null);
    const detailCodigoSesion = detail?.codigoSesion;
    const detailEstado = detail?.estado;

    const loadDashboard = useCallback(async (nextFilters: ChatSessionFilter) => {
        setIsLoading(true);
        setError(null);

        try {
            const response =
                await chatbotService.consultarSupervision(nextFilters);
            setDashboard(response);
        } catch (loadError) {
            setDashboard(null);
            setError(getErrorMessage(loadError));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            void loadDashboard({});
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [loadDashboard]);

    const applyFilters = useCallback(
        async (nextFilters: ChatSessionFilter) => {
            setFilters(nextFilters);
            await loadDashboard(nextFilters);
        },
        [loadDashboard],
    );

    const selectSession = useCallback(async (sesionId: number) => {
        setSelectedSessionId(sesionId);
        setDetail(null);
        setDetailError(null);
        setIsDetailLoading(true);

        try {
            const response =
                await chatbotService.obtenerDetalleSesion(sesionId);
            setDetail(response);
        } catch (loadError) {
            setDetailError(getErrorMessage(loadError));
        } finally {
            setIsDetailLoading(false);
        }
    }, []);

    const closeDetail = useCallback(() => {
        setSelectedSessionId(null);
        setDetail(null);
        setDetailError(null);
    }, []);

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
            eventSource.removeEventListener("nuevo-mensaje", handleMessage);
            eventSource.close();
        };
    }, [detailCodigoSesion, detailEstado]);

    return {
        filters,
        dashboard,
        selectedSessionId,
        detail,
        isLoading,
        isDetailLoading,
        error,
        detailError,
        applyFilters,
        selectSession,
        closeDetail,
        reload: () => loadDashboard(filters),
    };
}

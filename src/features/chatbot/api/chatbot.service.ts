import { apiClient } from "@/lib/axios";
import type { OrdenResponse } from "@/features/orders/types";
import { useAuthStore } from "@/store/authStore";
import type {
    ChatbotBandejaEvent,
    ChatMessageRequest,
    ChatMessageResponse,
    ChatMetricsDashboard,
    ConvertTicketToOrderRequest,
    ChatSessionFilter,
    ChatSessionDetail,
    ChatSessionSummary,
    PreRegistrationTicket,
} from "../types/chatbot.types";

const publicSessionPath = (codigoSesion: string) =>
    `/chatbot/public/sesiones/${encodeURIComponent(codigoSesion)}`;

export const chatbotService = {
    iniciarSesion: async (): Promise<ChatSessionDetail> => {
        const response = await apiClient.post<ChatSessionDetail>(
            "/chatbot/public/sesiones",
        );
        return response.data;
    },

    obtenerSesion: async (codigoSesion: string): Promise<ChatSessionDetail> => {
        const response = await apiClient.get<ChatSessionDetail>(
            publicSessionPath(codigoSesion),
        );
        return response.data;
    },

    enviarMensaje: async (
        codigoSesion: string,
        data: ChatMessageRequest,
    ): Promise<ChatMessageResponse> => {
        const response = await apiClient.post<ChatMessageResponse>(
            `${publicSessionPath(codigoSesion)}/mensajes`,
            data,
        );
        return response.data;
    },

    suscribirseAlStream: (codigoSesion: string): EventSource => {
        const baseUrl = apiClient.defaults.baseURL?.replace(/\/$/, "") ?? "";
        return new EventSource(
            `${baseUrl}${publicSessionPath(codigoSesion)}/stream`,
        );
    },

    cerrarSesion: async (codigoSesion: string): Promise<ChatSessionDetail> => {
        const response = await apiClient.patch<ChatSessionDetail>(
            `${publicSessionPath(codigoSesion)}/cerrar`,
        );
        return response.data;
    },

    buscarTicketPorCodigo: async (
        codigoTicket: string,
    ): Promise<PreRegistrationTicket> => {
        const response = await apiClient.get<PreRegistrationTicket>(
            `/chatbot/tickets/${encodeURIComponent(codigoTicket.trim())}`,
        );
        return response.data;
    },

    convertirTicketAOrden: async (
        codigoTicket: string,
        data: ConvertTicketToOrderRequest,
    ): Promise<OrdenResponse> => {
        const response = await apiClient.post<OrdenResponse>(
            `/chatbot/tickets/${encodeURIComponent(codigoTicket.trim())}/convertir-orden`,
            data,
        );
        return response.data;
    },

    listarBandeja: async (): Promise<ChatSessionSummary[]> => {
        const response = await apiClient.get<ChatSessionSummary[]>(
            "/chatbot/bandeja",
        );
        return response.data;
    },

    obtenerDetalleSesion: async (
        sesionId: number,
    ): Promise<ChatSessionDetail> => {
        const response = await apiClient.get<ChatSessionDetail>(
            `/chatbot/sesiones/${sesionId}`,
        );
        return response.data;
    },

    responderSesion: async (
        sesionId: number,
        data: ChatMessageRequest,
    ): Promise<ChatMessageResponse> => {
        const response = await apiClient.post<ChatMessageResponse>(
            `/chatbot/bandeja/${sesionId}/responder`,
            data,
        );
        return response.data;
    },

    cerrarSesionAdministrativa: async (
        sesionId: number,
    ): Promise<ChatSessionDetail> => {
        const response = await apiClient.patch<ChatSessionDetail>(
            `/chatbot/bandeja/${sesionId}/cerrar`,
        );
        return response.data;
    },

    consultarSupervision: async (
        filters: ChatSessionFilter,
    ): Promise<ChatMetricsDashboard> => {
        const response = await apiClient.get<ChatMetricsDashboard>(
            "/chatbot/admin/sesiones",
            { params: filters },
        );
        return response.data;
    },

    suscribirseAlBandeja: (
        onEvent: (event: ChatbotBandejaEvent) => void,
        onError: (error: Error) => void,
        onOpen?: () => void,
    ): (() => void) => {
        const controller = new AbortController();
        const token = useAuthStore.getState().token;
        const baseUrl = apiClient.defaults.baseURL?.replace(/\/$/, "") ?? "";

        const connect = async () => {
            try {
                const response = await fetch(
                    `${baseUrl}/chatbot/bandeja/stream`,
                    {
                        headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : undefined,
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error(
                        `No se pudo conectar al stream (${response.status}).`,
                    );
                }

                if (!response.body) {
                    throw new Error("El stream no devolvió datos.");
                }

                onOpen?.();

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = "";

                while (!controller.signal.aborted) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const parts = buffer.split(/\r?\n\r?\n/);
                    buffer = parts.pop() ?? "";

                    parts.forEach((part) => {
                        const eventName = part
                            .split(/\r?\n/)
                            .find((line) => line.startsWith("event:"))
                            ?.slice(6)
                            .trim();
                        const data = part
                            .split(/\r?\n/)
                            .filter((line) => line.startsWith("data:"))
                            .map((line) => line.slice(5).trim())
                            .join("\n");

                        if (
                            eventName !== "bandeja-actualizada" ||
                            !data
                        ) {
                            return;
                        }

                        try {
                            onEvent(JSON.parse(data) as ChatbotBandejaEvent);
                        } catch {
                            onError(
                                new Error(
                                    "El servidor envió un evento de bandeja inválido.",
                                ),
                            );
                        }
                    });
                }
            } catch (streamError) {
                if (
                    !controller.signal.aborted &&
                    streamError instanceof Error
                ) {
                    onError(streamError);
                }
            }
        };

        void connect();
        return () => controller.abort();
    },
};
export type ChatSessionStatus =
    | "ATENDIDO_IA"
    | "TRANSFERIDO_HUMANO"
    | "EN_ATENCION_HUMANA"
    | "CERRADO";

export type ChatSenderType = "CLIENTE" | "CHATBOT_IA" | "ADMINISTRATIVO";

export type ChatbotStatus =
    | "idle"
    | "initializing"
    | "ready"
    | "human"
    | "closed"
    | "error";

export type ChatStreamStatus =
    | "idle"
    | "connecting"
    | "connected"
    | "disconnected";

export type PreRegistrationTicketStatus =
    | "SOLICITUD_RECIBIDA"
    | "CONVERTIDO_ORDEN"
    | "CANCELADO";

export interface ChatMessageRequest {
    contenido: string;
}

export interface ChatMessageResponse {
    mensajeId: number;
    remitente: ChatSenderType;
    contenido: string;
    fechaEnvio: string;
}

export interface PreRegistrationTicket {
    ticketId: number;
    codigoTicket: string;
    estado: PreRegistrationTicketStatus;
    nombreCliente: string;
    identificacionCliente: string;
    telefonoCliente: string;
    correoCliente: string;
    tipoEquipo: string;
    marca: string;
    modelo: string;
    fallaReportada: string;
    accesorios: string | null;
    fechaCreacion: string;
    ordenGeneradaId: number | null;
    codigoOrdenGenerada: string | null;
}

export interface ConvertTicketToOrderRequest {
    numeroSerie: string;
    color: string;
    estadoFisicoInicial: string;
    fotografiaInicial: string;
    tipoEquipoId: number;
    tecnicoId: number;
    fechaEstimadaEntrega?: string;
    observaciones?: string;
}

export interface ChatSessionDetail {
    sesionId: number;
    codigoSesion: string;
    estado: ChatSessionStatus;
    resueltoPorIa: boolean;
    motivoTransferencia: string | null;
    clienteNombre: string | null;
    administrativoNombre: string | null;
    fechaInicio: string;
    fechaTransferencia: string | null;
    fechaCierre: string | null;
    ticket: PreRegistrationTicket | null;
    mensajes: ChatMessageResponse[];
}

export interface ChatSessionSummary {
    sesionId: number;
    codigoSesion: string;
    estado: ChatSessionStatus;
    resueltoPorIa: boolean;
    clienteNombre: string | null;
    administrativoNombre: string | null;
    codigoTicket: string | null;
    fechaInicio: string;
    fechaUltimoMensaje: string;
    totalMensajes: number;
}

export interface ChatMetricsDashboard {
    totalSesiones: number;
    resueltasPorIa: number;
    transferidasAHumano: number;
    tasaResolucionIa: number;
    tasaTransferencia: number;
    sesiones: ChatSessionSummary[];
}

export interface ChatSessionFilter {
    fechaInicio?: string;
    fechaFin?: string;
    estado?: ChatSessionStatus;
    busqueda?: string;
}

export interface ChatbotBandejaEvent {
    tipo: string;
    sesionId: number;
}
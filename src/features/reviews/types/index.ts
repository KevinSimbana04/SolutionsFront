export interface ReviewResponse {
    resenaId: number;
    ordenId: number;
    codigoOrden: string;
    tecnicoNombreCompleto: string;
    calificacion: number;
    comentario?: string | null;
    fechaCreacion: string;
}

export interface CreateReviewRequest {
    calificacion: number;
    comentario?: string;
}

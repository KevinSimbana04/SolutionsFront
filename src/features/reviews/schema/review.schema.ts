import { z } from "zod";

export const reviewSchema = z.object({
    calificacion: z.number()
        .int("La calificación debe ser un número entero")
        .min(1, "Selecciona una calificación de 1 a 5 estrellas")
        .max(5, "La calificación máxima es de 5 estrellas"),
    comentario: z.string()
        .trim()
        .max(500, "El comentario no puede superar 500 caracteres")
        .optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

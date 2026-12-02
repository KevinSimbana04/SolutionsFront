import { z } from "zod";

export const orderDeliverySchema = z.object({
    personaRecibe: z.string()
        .trim()
        .min(3, "El nombre debe tener entre 3 y 120 caracteres")
        .max(120, "El nombre debe tener entre 3 y 120 caracteres")
        .regex(/^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u, "Ingrese un nombre válido; puede usar espacios, guiones o apóstrofes"),
    identificacionRecibe: z.string()
        .trim()
        .min(5, "La identificación debe tener entre 5 y 20 caracteres")
        .max(20, "La identificación debe tener entre 5 y 20 caracteres")
        .regex(/^[\p{L}\p{N}-]+$/u, "Use solo letras, números o guiones en la identificación"),
    observacionesEntrega: z.string()
        .trim()
        .max(300, "Las observaciones de entrega no pueden superar 300 caracteres")
        .optional(),
});

export type OrderDeliveryInput = z.infer<typeof orderDeliverySchema>;

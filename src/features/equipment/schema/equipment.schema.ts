import { z } from "zod";

export const tiposEquipo = [
    "Computadora_de_escritorio", "Laptop", "Teléfono", "Tablet", 
    "Impresora", "Camara", "DVR_NVR", "Monitor", "Parlantes", "Otro",
] as const;

export const numeroSerieSchema = z.string().trim().min(1, { message: "El número de serie es obligatorio" }).pipe(
    z.string()
        .min(5, { message: "Ingresa al menos 5 caracteres" })
        .max(30, { message: "No puede exceder los 30 caracteres" })
        .regex(/^[a-zA-Z0-9-]+$/, { message: "El número de serie solo puede contener letras, números y guiones" })
);

export const colorSchema = z.string().trim().min(1, { message: "El color es obligatorio" }).pipe(
    z.string()
        .max(30, { message: "No puede exceder los 30 caracteres" })
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: "El color solo puede contener letras" })
);

export const estadoFisicoInicialSchema = z.string().trim().min(1, { message: "El estado físico inicial es obligatorio" }).pipe(
    z.string()
        .min(10, { message: "Describe el estado físico con al menos 10 caracteres" })
        .max(300, { message: "No puede exceder los 300 caracteres" })
        .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: "Usa solo letras" })
);

export const fotografiaInicialSchema = z.string().min(1, { message: "Selecciona una fotografía" }).pipe(
    z.string().regex(/^data:image\/(?:jpeg|png);base64,/, { message: "Debe ser JPG o PNG" })
);

export const observacionesSchema = z.string().trim()
    .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:-]*$/, {
        message: "Las observaciones contienen caracteres no permitidos",
    })
    .max(300, { message: "No puede exceder los 300 caracteres" })
    .optional();

export const equipoSchema = z.object({
    clienteId: z.string().min(1, { message: "Selecciona un cliente" }),
    tipoEquipo: z.enum(tiposEquipo, { message: "Selecciona el tipo de equipo" }),
    marca: z.string().trim().min(1, { message: "La marca es obligatoria" }).pipe(
        z.string()
            .max(50, { message: "No puede exceder los 50 caracteres" })
            .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: "La marca solo puede contener letras" })
    ),
    modelo: z.string().trim().min(1, { message: "El modelo es obligatorio" }).pipe(
        z.string()
            .max(50, { message: "No puede exceder los 50 caracteres" })
            .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: "El modelo solo puede contener letras y números" })
    ),
    numeroSerie: numeroSerieSchema,
    color: colorSchema,
    accesorios: z.string().trim().min(1, { message: "Los accesorios son obligatorios" }).pipe(
        z.string().regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: "Usa solo letras" })
    ),
    estadoFisicoInicial: estadoFisicoInicialSchema,
    fotografiaInicial: fotografiaInicialSchema,
    fallaReportada: z.string().trim().min(1, { message: "La falla reportada es obligatoria" }).pipe(
        z.string()
            .min(10, { message: "Describe la falla con al menos 10 caracteres" })
            .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: "Usa solo letras" })
    ),
    observaciones: observacionesSchema,
});

export type EquipoFormData = z.infer<typeof equipoSchema>;
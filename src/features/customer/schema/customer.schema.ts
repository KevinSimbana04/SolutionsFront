import { z } from "zod";

export const clienteSchema = z.object({
    identificacion: z
        .string()
        .trim()
        .min(1, { message: 'La identificación es obligatoria' })
        .pipe(
            z.string()
                .regex(/^\d+$/, { message: 'La identificación solo puede contener números' })
                .length(10, { message: 'La identificación debe contener exactamente 10 dígitos' })
        ),
    nombres: z
        .string()
        .trim()
        .min(1, { message: 'El nombre es obligatorio' })
        .pipe(
            z.string()
                .min(3, { message: 'Ingresa al menos 3 caracteres' })
                .max(25, { message: 'No puede exceder los 25 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, { message: 'El nombre solo puede contener letras y espacios' })
        ),
    apellidos: z
        .string()
        .trim()
        .min(1, { message: 'El apellido es obligatorio' })
        .pipe(
            z.string()
                .min(3, { message: 'Ingresa al menos 3 caracteres' })
                .max(25, { message: 'No puede exceder los 25 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, { message: 'El apellido solo puede contener letras y espacios' })
        ),
    telefono: z
        .string()
        .trim()
        .min(1, { message: 'El teléfono es obligatorio' })
        .pipe(
            z.string()
                .min(9, { message: 'Ingresa al menos 9 dígitos' })
                .max(10, { message: 'No puede exceder los 10 dígitos' })
                .regex(/^(09\d{8}|0[2-7]\d{7})$/, { message: 'Ingresa un teléfono ecuatoriano válido' })
        ),
    correo: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, { message: 'El correo electrónico es obligatorio' })
        .pipe(
            z.string()
                .email({ message: 'El correo electrónico no es válido' })
                .refine(
                    (correo) => ['gmail.com', 'hotmail.com', 'outlook.com'].includes(correo.split('@')[1]),
                    { message: 'Solo se permiten correos de Gmail, Hotmail u Outlook' }
                )
        ),
    direccion: z
        .string()
        .trim()
        .min(1, { message: 'La dirección es obligatoria' })
        .pipe(
            z.string()
                .min(10, { message: 'Ingresa al menos 10 caracteres' })
                .max(200, { message: 'No puede exceder los 200 caracteres' })
                .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,#/-]+$/, {
                    message: 'La dirección solo puede contener letras, números y caracteres comunes'
                })
        ),
});

export type ClienteFormData = z.infer<typeof clienteSchema>;
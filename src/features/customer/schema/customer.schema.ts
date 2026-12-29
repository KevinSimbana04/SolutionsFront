import { z } from "zod";

export const clienteSchema = z.object({
    identificacion: z
        .string()
        .trim()
        .regex(/^\d{10}$/, { message: 'La identificación debe contener exactamente 10 dígitos' }),
    nombres: z
        .string()
        .trim()
        .min(1, { message: 'El nombre es obligatorio' })
        .pipe(
            z.string()
                .min(3, { message: 'Ingresa al menos 3 caracteres' })
                .max(25, { message: 'No puede exceder los 25 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: 'El nombre solo puede contener letras y espacios' })
        ),
    apellidos: z
        .string()
        .trim()
        .min(1, { message: 'El apellido es obligatorio' })
        .pipe(
            z.string()
                .min(3, { message: 'Ingresa al menos 3 caracteres' })
                .max(25, { message: 'No puede exceder los 25 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: 'El apellido solo puede contener letras y espacios' })
        ),
    telefono: z
        .string()
        .trim()
        .regex(/^\d{10}$/, { message: 'El teléfono debe contener exactamente 10 dígitos' }),
    correo: z
        .string()
        .trim()
        .email({ message: 'El correo electrónico no es válido' }),
    direccion: z
        .string()
        .trim()
        .min(10, { message: 'La dirección debe tener al menos 10 caracteres' })
        .max(200, { message: 'La dirección no puede exceder los 200 caracteres' }),
});

export type ClienteFormData = z.infer<typeof clienteSchema>;
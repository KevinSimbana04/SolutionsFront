import { z } from 'zod';

export const empleadoSchema = z.object({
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
                .max(15, { message: 'No puede exceder los 15 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, { message: 'El nombre contiene caracteres no permitidos' })
        ),
    apellidos: z
        .string()
        .trim()
        .min(1, { message: 'El apellido es obligatorio' })
        .pipe(
            z.string()
                .min(3, { message: 'Ingresa al menos 3 caracteres' })
                .max(25, { message: 'No puede exceder los 25 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, { message: 'El apellido contiene caracteres no permitidos' })
        ),
    telefono: z
        .string()
        .trim()
        .min(1, { message: 'El teléfono es obligatorio' })
        .pipe(
            z.string()
                .regex(/^\d+$/, { message: 'El teléfono solo puede contener números' })
                .length(10, { message: 'El teléfono debe contener exactamente 10 dígitos' })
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
                    message: 'La dirección contiene caracteres no permitidos'
                })
        ),
    cargo: z
        .string()
        .trim()
        .min(1, { message: 'El cargo es obligatorio' })
        .pipe(
            z.string()
                .max(50, { message: 'No puede exceder los 50 caracteres' })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, {
                    message: 'El cargo contiene caracteres no permitidos'
                })
        ),
    rol: z.enum(['ADMINISTRADOR', 'ADMINISTRATIVO', 'TECNICO'], { message: 'El rol es obligatorio' })
});

export type EmpleadoFormData = z.infer<typeof empleadoSchema>;
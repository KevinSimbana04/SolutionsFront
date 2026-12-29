import { z } from 'zod';

export const empleadoSchema = z.object({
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
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/, { message: 'El apellido contiene caracteres no permitidos' })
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
        .email({ message: 'El correo electrónico no es válido' }),
    direccion: z
        .string()
        .trim()
        .min(10, { message: 'La dirección debe tener al menos 10 caracteres' })
        .max(200, { message: 'La dirección no puede exceder los 200 caracteres' }),
    cargo: z
        .string()
        .trim()
        .min(1, { message: 'El cargo es obligatorio' }),
    rol: z.enum(['ADMINISTRADOR', 'ADMINISTRATIVO', 'TECNICO'], { message: 'El rol es obligatorio' })
});

export type EmpleadoFormData = z.infer<typeof empleadoSchema>;
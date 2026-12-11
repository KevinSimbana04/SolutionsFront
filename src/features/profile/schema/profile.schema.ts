import { z } from "zod";

export const profileUpdateSchema = z.object({
    nombres: z
        .string()
        .trim()
        .min(1, { message: "El nombre es obligatorio" })
        .pipe(
            z
                .string()
                .min(3, { message: "Ingresa al menos 3 caracteres" })
                .max(25, { message: "No puede exceder los 25 caracteres" })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, {
                    message:
                        "El nombre solo puede contener letras y espacios",
                }),
        ),
    apellidos: z
        .string()
        .trim()
        .min(1, { message: "El apellido es obligatorio" })
        .pipe(
            z
                .string()
                .min(3, { message: "Ingresa al menos 3 caracteres" })
                .max(25, { message: "No puede exceder los 25 caracteres" })
                .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, {
                    message:
                        "El apellido solo puede contener letras y espacios",
                }),
        ),
    telefono: z
        .string()
        .trim()
        .min(1, { message: "El teléfono es obligatorio" })
        .pipe(
            z
                .string()
                .min(9, { message: "Ingresa al menos 9 dígitos" })
                .max(10, { message: "No puede exceder los 10 dígitos" })
                .regex(/^(09\d{8}|0[2-7]\d{7})$/, {
                    message: "Ingresa un teléfono ecuatoriano válido",
                }),
        ),
    direccion: z
        .string()
        .trim()
        .min(1, { message: "La dirección es obligatoria" })
        .pipe(
            z
                .string()
                .min(10, { message: "Ingresa al menos 10 caracteres" })
                .max(200, { message: "No puede exceder los 200 caracteres" })
                .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,#/-]+$/, {
                    message:
                        "La dirección solo puede contener letras, números y caracteres comunes",
                }),
        ),
});

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;

export const changePasswordSchema = z
    .object({
        contraseniaActual: z
            .string()
            .min(1, "La contraseña actual es obligatoria"),
        nuevaContrasenia: z
            .string()
            .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-]).{8,}$/,
                "Debe incluir mayúscula, minúscula, número y carácter especial",
            ),
        confirmacionContrasenia: z
            .string()
            .min(1, "La confirmación de contraseña es obligatoria"),
    })
    .refine(
        (data) =>
            data.nuevaContrasenia === data.confirmacionContrasenia,
        {
            message: "Las contraseñas nuevas deben coincidir",
            path: ["confirmacionContrasenia"],
        },
    )
    .refine(
        (data) =>
            data.contraseniaActual !== data.nuevaContrasenia,
        {
            message: "La nueva contraseña debe ser diferente a la actual",
            path: ["nuevaContrasenia"],
        },
    );

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
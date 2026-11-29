import { z } from "zod";

const resultadoPruebaSchema = z
    .enum(["PRUEBAS_SATISFACTORIAS", "PRUEBAS_FALLIDAS"])
    .or(z.literal(""))
    .transform((resultado) => resultado || undefined);

const textoPermitido = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:()/#%+-]+$/;

const textoOpcionalSchema = z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:()/#%+-]*$/, {
        message: "El texto contiene caracteres no permitidos",
    })
    .transform((valor) => valor || undefined);

export const registrarAvanceReparacionSchema = z
    .object({
        estadoOperativo: z.enum([
            "EN_REPARACION",
            "EN_ESPERA_REPUESTOS",
            "REPARACION_TERMINADA",
            "EN_PRUEBAS",
        ]),
        bitacoraDeAcciones: z
            .string()
            .trim()
            .min(1, { message: "Las acciones realizadas son obligatorias" })
            .pipe(
                z.string()
                    .min(10, { message: "Ingresa al menos 10 caracteres" })
                    .regex(textoPermitido, { message: "El texto contiene caracteres no permitidos" })
            ),
        motivoFallo: textoOpcionalSchema,
        resultadoPrueba: resultadoPruebaSchema,
        historialPruebas: textoOpcionalSchema,
        repuestosUtilizadosIds: z
            .array(z.string().regex(/^[1-9]\d*$/, { message: "El repuesto seleccionado no es válido" }))
            .transform((ids) => ids.map(Number)),
    })
    .superRefine((data, context) => {
        if (data.estadoOperativo === "EN_ESPERA_REPUESTOS" && !data.motivoFallo) {
            context.addIssue({
                code: "custom",
                path: ["motivoFallo"],
                message: "El motivo de espera de repuestos es obligatorio",
            });
        } else if (
            data.estadoOperativo === "EN_ESPERA_REPUESTOS"
            && (data.motivoFallo?.length ?? 0) < 10
        ) {
            context.addIssue({
                code: "custom",
                path: ["motivoFallo"],
                message: "Ingresa al menos 10 caracteres",
            });
        }

        if (data.estadoOperativo !== "EN_PRUEBAS") return;

        if (!data.resultadoPrueba) {
            context.addIssue({
                code: "custom",
                path: ["resultadoPrueba"],
                message: "Selecciona el resultado de las pruebas",
            });
            return;
        }

        if (
            data.resultadoPrueba === "PRUEBAS_SATISFACTORIAS"
            && !data.historialPruebas
        ) {
            context.addIssue({
                code: "custom",
                path: ["historialPruebas"],
                message: "Las observaciones de las pruebas son obligatorias",
            });
        } else if (
            data.resultadoPrueba === "PRUEBAS_SATISFACTORIAS"
            && (data.historialPruebas?.length ?? 0) < 10
        ) {
            context.addIssue({
                code: "custom",
                path: ["historialPruebas"],
                message: "Ingresa al menos 10 caracteres",
            });
        }

        if (
            data.resultadoPrueba === "PRUEBAS_FALLIDAS"
            && !data.motivoFallo
        ) {
            context.addIssue({
                code: "custom",
                path: ["motivoFallo"],
                message: "El motivo del fallo es obligatorio",
            });
        } else if (
            data.resultadoPrueba === "PRUEBAS_FALLIDAS"
            && (data.motivoFallo?.length ?? 0) < 10
        ) {
            context.addIssue({
                code: "custom",
                path: ["motivoFallo"],
                message: "Ingresa al menos 10 caracteres",
            });
        }
    });

export type RegistrarAvanceReparacionFormInput =
    z.input<typeof registrarAvanceReparacionSchema>;
export type RegistrarAvanceReparacionFormData =
    z.output<typeof registrarAvanceReparacionSchema>;

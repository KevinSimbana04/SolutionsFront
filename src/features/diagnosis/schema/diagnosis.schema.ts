import { z } from "zod";

const textoPermitido = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:()/#%+-]+$/;
const textoSoloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;

const textoRequerido = (campo: string, minimo: number, soloLetras = false) => z
    .string()
    .trim()
    .min(1, { message: `${campo} es obligatorio` })
    .pipe(
        z.string()
            .min(minimo, { message: `Ingresa al menos ${minimo} caracteres` })
            .regex(soloLetras ? textoSoloLetras : textoPermitido, {
                message: soloLetras
                    ? "El formato del texto no es válido"
                    : "El texto contiene caracteres no permitidos",
            })
    );

const textoOpcionalSchema = z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:()/#%+-]*$/, {
        message: "El texto contiene caracteres no permitidos",
    })
    .transform((valor) => valor || undefined);

const textoSoloLetrasOpcionalSchema = z
    .string()
    .trim()
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/, {
        message: "El formato del texto no es válido",
    })
    .transform((valor) => valor || undefined);

const numeroDecimalOpcionalSchema = z
    .string()
    .trim()
    .pipe(z.union([
        z.literal(""),
        z.string().regex(/^\d+(?:[.,]\d{1,2})?$/, {
            message: "Ingresa solo números positivos, con hasta dos decimales",
        }),
    ]))
    .transform((valor) => valor ? Number(valor.replace(",", ".")) : undefined);

const enteroOpcionalSchema = z
    .string()
    .trim()
    .pipe(z.union([
        z.literal(""),
        z.string().regex(/^\d+$/, {
            message: "Ingresa solo números enteros positivos",
        }),
    ]))
    .transform((valor) => valor ? Number(valor) : undefined);

export const diagnosticoSchema = z
    .object({
        causaProbableTecnico: textoRequerido("La falla técnica", 10, true),
        pruebasRealizadas: textoRequerido("Las pruebas realizadas", 10),
        posibilidadesReparacion: z.enum(["TIENE_REPARACION", "SIN_REPARACION"]).or(z.literal("")),
        repuestosRequeridos: textoOpcionalSchema,
        valorManoObra: numeroDecimalOpcionalSchema,
        tiempoEstimado: enteroOpcionalSchema,
        justificacionInvalida: textoSoloLetrasOpcionalSchema,
        observacionesTecnico: textoSoloLetrasOpcionalSchema,
    })
    .superRefine((data, context) => {
        if (
            data.posibilidadesReparacion !== "TIENE_REPARACION"
            && data.valorManoObra !== undefined
            && data.valorManoObra <= 0
        ) {
            context.addIssue({
                code: "custom",
                path: ["valorManoObra"],
                message: "El valor de mano de obra debe ser mayor que cero",
            });
        }

        if (
            data.tiempoEstimado !== undefined
            && (
                !Number.isInteger(data.tiempoEstimado)
                || data.tiempoEstimado < 1
                || data.tiempoEstimado > 30
            )
        ) {
            context.addIssue({
                code: "custom",
                path: ["tiempoEstimado"],
                message: "El tiempo estimado debe ser un número entero entre 1 y 30 días",
            });
        }

        if (!data.posibilidadesReparacion) {
            context.addIssue({
                code: "custom",
                path: ["posibilidadesReparacion"],
                message: "Selecciona el dictamen de viabilidad",
            });
            return;
        }

        if (data.posibilidadesReparacion === "TIENE_REPARACION") {
            if (
                data.valorManoObra === undefined
                || !Number.isFinite(data.valorManoObra)
                || data.valorManoObra <= 0
            ) {
                context.addIssue({
                    code: "custom",
                    path: ["valorManoObra"],
                    message: "Ingresa un costo de mano de obra mayor que cero",
                });
            }

            if (data.tiempoEstimado === undefined) {
                context.addIssue({
                    code: "custom",
                    path: ["tiempoEstimado"],
                    message: "El tiempo estimado debe ser un número entero entre 1 y 30 días",
                });
            }
        }

        if (
            data.posibilidadesReparacion === "SIN_REPARACION"
            && !data.justificacionInvalida
        ) {
            context.addIssue({
                code: "custom",
                path: ["justificacionInvalida"],
                message: "La justificación técnica es obligatoria",
            });
        } else if (
            data.posibilidadesReparacion === "SIN_REPARACION"
            && (data.justificacionInvalida?.length ?? 0) < 15
        ) {
            context.addIssue({
                code: "custom",
                path: ["justificacionInvalida"],
                message: "Ingresa al menos 15 caracteres",
            });
        }
    });

export type DiagnosticoFormInput = z.input<typeof diagnosticoSchema>;
export type DiagnosticoFormData = z.output<typeof diagnosticoSchema>;

import { z } from "zod";

const isHttpUrl = (value: string): boolean => {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

export const createRegisterPaymentSchema = (saldoPendiente: number) => z.object({
    monto: z.string()
        .trim()
        .min(1, "El monto es obligatorio")
        .regex(/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/, "Ingrese un monto válido con máximo dos decimales")
        .refine((value) => Number(value) > 0, "El monto debe ser mayor a $0.00")
        .refine(
            (value) => Math.round(Number(value) * 100) <= Math.round(saldoPendiente * 100),
            `El monto no puede superar el saldo pendiente de $${saldoPendiente.toFixed(2)}`,
        ),
    metodoPago: z.enum(["EFECTIVO", "TRANSFERENCIA"], { error: "El método de pago es obligatorio" }),
    referenciaBancaria: z.string().trim().optional(),
    comprobanteUrl: z.string().trim()
        .refine((value) => value === "" || isHttpUrl(value), "Ingrese una URL válida para el comprobante")
        .optional(),
    observaciones: z.string().trim().max(300, "Las observaciones no pueden superar 300 caracteres").optional(),
}).superRefine((data, context) => {
    if (data.metodoPago !== "TRANSFERENCIA") return;
    if (!data.referenciaBancaria) {
        context.addIssue({
            code: "custom",
            path: ["referenciaBancaria"],
            message: "El número de referencia o transacción bancaria es obligatorio para pagos por transferencia",
        });
        return;
    }
    if (!/^[a-zA-Z0-9-]{5,30}$/.test(data.referenciaBancaria)) {
        context.addIssue({
            code: "custom",
            path: ["referenciaBancaria"],
            message: "La referencia bancaria debe tener entre 5 y 30 caracteres alfanuméricos",
        });
    }
});

export type RegisterPaymentInput = z.infer<ReturnType<typeof createRegisterPaymentSchema>>;

export const cancelPaymentSchema = z.object({
    motivoAnulacion: z.string()
        .trim()
        .min(10, "El motivo de anulación es obligatorio y debe tener al menos 10 caracteres")
        .max(300, "El motivo no puede superar 300 caracteres"),
});

export type CancelPaymentInput = z.infer<typeof cancelPaymentSchema>;

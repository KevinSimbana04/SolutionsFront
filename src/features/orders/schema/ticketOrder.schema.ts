import { z } from "zod";

import {
    colorSchema,
    estadoFisicoInicialSchema,
    fotografiaInicialSchema,
    numeroSerieSchema,
    observacionesSchema,
} from "@/features/equipment/schema/equipment.schema";

export const ticketOrderSchema = z.object({
    numeroSerie: numeroSerieSchema,
    color: colorSchema,
    estadoFisicoInicial: estadoFisicoInicialSchema,
    fotografiaInicial: fotografiaInicialSchema,
    tipoEquipoId: z.number({ message: "Selecciona el tipo de equipo" })
        .positive({ message: "Selecciona el tipo de equipo" }),
    tecnicoId: z.number({ message: "Selecciona el técnico responsable" })
        .positive({ message: "Selecciona el técnico responsable" }),
    fechaEstimadaEntrega: z.string().optional(),
    observaciones: observacionesSchema,
});

export type TicketOrderFormData = z.infer<typeof ticketOrderSchema>;

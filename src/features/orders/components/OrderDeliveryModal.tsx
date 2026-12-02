import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
    LuClipboardCheck,
    LuLoaderCircle,
    LuTruck,
    LuUserRound,
} from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import OrderDeliveryBalanceStatus from "@/features/payments/components/OrderDeliveryBalanceStatus";
import { paymentApi } from "@/features/payments/api/payment.service";
import type { OrderBalanceSummary } from "@/features/payments/types";
import { extractErrorMessage } from "@/utils/error.utils";
import { ordenService } from "../api/order.service";
import { formatearEstado } from "../constants/orderStatus";
import { orderDeliverySchema, type OrderDeliveryInput } from "../schema/orderDelivery.schema";

interface Props {
    ordenId: number;
    codigoOrden: string;
    estadoOrden: string;
    onClose: () => void;
    onDelivered: () => void;
    onRegisterPayment: () => void;
}

export default function OrderDeliveryModal({
    ordenId,
    codigoOrden,
    estadoOrden,
    onClose,
    onDelivered,
    onRegisterPayment,
}: Props) {
    const needsBalanceCheck = estadoOrden === "LISTO_PARA_ENTREGA";
    const [balance, setBalance] = useState<OrderBalanceSummary | null>(null);
    const [balanceStatus, setBalanceStatus] = useState<"loading" | "ready" | "error">(
        needsBalanceCheck ? "loading" : "ready",
    );
    const [balanceRetryKey, setBalanceRetryKey] = useState(0);
    const blocked = needsBalanceCheck && (
        balanceStatus !== "ready" || !balance || balance.saldoPendiente > 0
    );
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm<OrderDeliveryInput>({
        resolver: zodResolver(orderDeliverySchema),
        mode: "onChange",
    });
    const [personaRecibe, identificacionRecibe, observacionesEntrega] = useWatch({
        control,
        name: ["personaRecibe", "identificacionRecibe", "observacionesEntrega"],
    });

    useEffect(() => {
        if (!needsBalanceCheck) return;

        let active = true;
        paymentApi.getOrderPayments(ordenId)
            .then((response) => {
                if (!active) return;
                setBalance(response);
                setBalanceStatus("ready");
            })
            .catch((error: unknown) => {
                if (!active) return;
                setBalanceStatus("error");
                toast.error(extractErrorMessage(error));
            });
        return () => {
            active = false;
        };
    }, [ordenId, needsBalanceCheck, balanceRetryKey]);

    const submit = async (data: OrderDeliveryInput) => {
        if (blocked) return;
        try {
            await ordenService.entregarEquipo(ordenId, data);
            toast.success("Entrega registrada correctamente");
            onDelivered();
        } catch (error) {
            toast.error(extractErrorMessage(error));
        }
    };

    return (
        <ModalShell title="Registrar entrega" subtitle={`Orden ${codigoOrden}`} onClose={onClose}>
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                    <LuTruck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                    <p className="text-h3 text-dark">Confirmación de retiro</p>
                    <p className="mt-1 text-main text-gray-600">
                        Verifica los datos de quien recibe el equipo antes de registrar su salida.
                    </p>
                    <p className="mt-2 text-footer font-medium text-primary">
                        Estado actual: {formatearEstado(estadoOrden)}
                    </p>
                </div>
            </div>

            {needsBalanceCheck && (
                <OrderDeliveryBalanceStatus
                    balance={balance}
                    status={balanceStatus}
                    onRetry={() => {
                        setBalanceStatus("loading");
                        setBalanceRetryKey((key) => key + 1);
                    }}
                    onRegisterPayment={onRegisterPayment}
                />
            )}

            {(!needsBalanceCheck || balanceStatus === "ready") && !blocked && (
                <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                        <LuUserRound className="h-5 w-5 text-primary" aria-hidden="true" />
                        <h3 className="text-h3 text-dark">Datos de quien recibe</h3>
                    </div>

                    <div>
                        <label htmlFor="persona-recibe" className="text-label text-gray-700">
                            Nombre completo <span className="text-red-600" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="persona-recibe"
                            autoComplete="name"
                            maxLength={120}
                            aria-invalid={Boolean(errors.personaRecibe)}
                            aria-describedby={errors.personaRecibe ? "persona-recibe-error" : "persona-recibe-help"}
                            {...register("personaRecibe")}
                            className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-main outline-none transition focus:ring-2 ${errors.personaRecibe ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-300 focus:border-primary focus:ring-primary/15"}`}
                        />
                        {errors.personaRecibe ? (
                            <p id="persona-recibe-error" role="alert" className="mt-1 text-footer text-red-600">{errors.personaRecibe.message}</p>
                        ) : (
                            <p id="persona-recibe-help" className="mt-1 text-footer text-gray-500">
                                {(personaRecibe?.trim().length ?? 0)}/120 · letras, espacios, guiones y apóstrofes
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="identificacion-recibe" className="text-label text-gray-700">
                            Identificación <span className="text-red-600" aria-hidden="true">*</span>
                        </label>
                        <input
                            id="identificacion-recibe"
                            autoComplete="off"
                            maxLength={20}
                            aria-invalid={Boolean(errors.identificacionRecibe)}
                            aria-describedby={errors.identificacionRecibe ? "identificacion-recibe-error" : "identificacion-recibe-help"}
                            {...register("identificacionRecibe")}
                            className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-main outline-none transition focus:ring-2 ${errors.identificacionRecibe ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-300 focus:border-primary focus:ring-primary/15"}`}
                        />
                        {errors.identificacionRecibe ? (
                            <p id="identificacion-recibe-error" role="alert" className="mt-1 text-footer text-red-600">{errors.identificacionRecibe.message}</p>
                        ) : (
                            <p id="identificacion-recibe-help" className="mt-1 text-footer text-gray-500">
                                {(identificacionRecibe?.trim().length ?? 0)}/20 · entre 5 y 20 letras, números o guiones
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="observaciones-entrega" className="text-label text-gray-700">
                            Observaciones <span className="font-normal text-gray-500">(opcional)</span>
                        </label>
                        <textarea
                            id="observaciones-entrega"
                            rows={3}
                            maxLength={300}
                            aria-invalid={Boolean(errors.observacionesEntrega)}
                            aria-describedby={errors.observacionesEntrega ? "observaciones-entrega-error" : "observaciones-entrega-help"}
                            {...register("observacionesEntrega")}
                            className={`mt-1 w-full resize-y rounded-lg border bg-white px-3 py-2.5 text-main outline-none transition focus:ring-2 ${errors.observacionesEntrega ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-300 focus:border-primary focus:ring-primary/15"}`}
                        />
                        {errors.observacionesEntrega ? (
                            <p id="observaciones-entrega-error" role="alert" className="mt-1 text-footer text-red-600">{errors.observacionesEntrega.message}</p>
                        ) : (
                            <p id="observaciones-entrega-help" className="mt-1 text-right text-footer text-gray-500">
                                {observacionesEntrega?.length ?? 0}/300
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-main font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || blocked}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-main font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting
                                ? <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                                : <LuClipboardCheck className="h-4 w-4" aria-hidden="true" />}
                            {isSubmitting ? "Registrando entrega..." : "Confirmar entrega"}
                        </button>
                    </div>
                </form>
            )}
        </ModalShell>
    );
}

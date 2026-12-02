import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
    LuCircleAlert,
    LuCircleDollarSign,
    LuCreditCard,
    LuLoaderCircle,
    LuWallet,
} from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import { extractErrorMessage } from "@/utils/error.utils";
import { formatCurrency } from "@/utils/date.utils";
import { paymentApi } from "../api/payment.service";
import { createRegisterPaymentSchema, type RegisterPaymentInput } from "../schema/payment.schema";
import type { OrderBalanceSummary } from "../types";

interface Props {
    ordenId: number;
    onClose: () => void;
    onSaved: () => void;
}

export default function RegisterPaymentModal({ ordenId, onClose, onSaved }: Props) {
    const [summary, setSummary] = useState<OrderBalanceSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const schema = useMemo(
        () => createRegisterPaymentSchema(summary?.saldoPendiente ?? 0),
        [summary?.saldoPendiente],
    );
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<RegisterPaymentInput>({
        resolver: zodResolver(schema),
        mode: "onChange",
        defaultValues: {
            monto: "",
            metodoPago: "EFECTIVO",
            referenciaBancaria: "",
            observaciones: "",
            comprobanteUrl: "",
        },
    });

    const metodo = useWatch({ control, name: "metodoPago" });
    const observaciones = useWatch({ control, name: "observaciones" }) ?? "";

    const loadSummary = async () => {
        setLoading(true);
        setLoadError(false);
        try {
            setSummary(await paymentApi.getOrderPayments(ordenId));
        } catch (error) {
            setLoadError(true);
            toast.error(extractErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        paymentApi.getOrderPayments(ordenId)
            .then((response) => {
                if (active) {
                    setSummary(response);
                    setLoadError(false);
                }
            })
            .catch((error: unknown) => {
                if (active) {
                    setLoadError(true);
                    toast.error(extractErrorMessage(error));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [ordenId]);

    const submit = async (data: RegisterPaymentInput) => {
        if (!summary || summary.saldoPendiente <= 0) {
            toast.error("La orden no tiene un saldo pendiente que pueda cobrarse");
            return;
        }
        try {
            await paymentApi.registerPayment(ordenId, {
                monto: Number(data.monto),
                metodoPago: data.metodoPago,
                referenciaBancaria: data.metodoPago === "TRANSFERENCIA" ? data.referenciaBancaria : undefined,
                comprobanteUrl: data.comprobanteUrl || undefined,
                observaciones: data.observaciones || undefined,
            });
            toast.success("Pago registrado correctamente");
            onSaved();
        } catch (error) {
            toast.error(extractErrorMessage(error));
        }
    };

    return (
        <ModalShell title="Registrar pago" subtitle={summary?.codigoOrden} onClose={onClose}>
            {loading ? (
                <div role="status" className="flex items-center justify-center gap-2 py-10 text-main text-gray-500">
                    <LuLoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-primary" />
                    Cargando saldo de la orden...
                </div>
            ) : loadError || !summary ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-main text-red-800">
                    <p className="font-semibold">No se pudo consultar el saldo actual.</p>
                    <button type="button" onClick={() => void loadSummary()} className="mt-2 font-semibold underline">Reintentar</button>
                </div>
            ) : summary.saldoPendiente <= 0 ? (
                <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center">
                    <LuCircleDollarSign aria-hidden="true" className="mx-auto h-8 w-8 text-green-700" />
                    <h3 className="mt-2 text-h3 text-dark">Orden pagada</h3>
                    <p className="mt-1 text-main text-gray-600">Esta orden no tiene saldo pendiente para registrar un nuevo cobro.</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
                    <section aria-label="Resumen de la orden" className="grid gap-3 rounded-xl border border-gray-200 bg-surface p-4 sm:grid-cols-2">
                        <div>
                            <span className="text-footer text-gray-500">Orden de trabajo</span>
                            <p className="mt-1 text-main font-semibold text-dark">{summary.codigoOrden}</p>
                            <p className="text-footer text-gray-600">{summary.equipoResumen}</p>
                        </div>
                        <div>
                            <span className="text-footer text-gray-500">Cliente</span>
                            <p className="mt-1 text-main font-medium text-dark">{summary.clienteNombreCompleto}</p>
                        </div>
                        <div>
                            <span className="text-footer text-gray-500">Total presupuestado</span>
                            <p className="mt-1 text-main font-semibold text-dark">{formatCurrency(summary.totalPresupuestado)}</p>
                        </div>
                        <div>
                            <span className="text-footer text-gray-500">Saldo máximo a cobrar</span>
                            <p className="mt-1 text-h3 text-primary">{formatCurrency(summary.saldoPendiente)}</p>
                        </div>
                    </section>

                    <div>
                        <label htmlFor="payment-amount" className="text-label text-dark">Monto a pagar</label>
                        <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                            <div className="relative flex-1">
                                <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-main text-gray-500">$</span>
                                <input
                                    id="payment-amount"
                                    {...register("monto")}
                                    type="text"
                                    inputMode="decimal"
                                    autoComplete="off"
                                    placeholder="0.00"
                                    aria-invalid={Boolean(errors.monto)}
                                    aria-describedby={errors.monto ? "payment-amount-error" : "payment-amount-help"}
                                    onChange={(event) => {
                                        const value = event.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
                                        setValue("monto", value, { shouldValidate: true, shouldDirty: true });
                                    }}
                                    className={`w-full rounded-lg border py-2.5 pl-8 pr-3 text-main outline-none focus:ring-2 focus:ring-primary/20 ${errors.monto ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-primary"}`}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setValue("monto", summary.saldoPendiente.toFixed(2), { shouldValidate: true, shouldDirty: true })}
                                className="rounded-lg border border-primary px-4 py-2.5 text-main font-semibold text-primary hover:bg-blue-50"
                            >
                                Liquidar saldo
                            </button>
                        </div>
                        {errors.monto ? (
                            <p id="payment-amount-error" role="alert" className="mt-1 text-footer text-red-600">{errors.monto.message}</p>
                        ) : (
                            <p id="payment-amount-help" className="mt-1 text-footer text-gray-500">Máximo permitido: {formatCurrency(summary.saldoPendiente)}. Use hasta dos decimales.</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="payment-method" className="text-label text-dark">Método de pago</label>
                        <div className="relative mt-1">
                            <LuWallet aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <select
                                id="payment-method"
                                {...register("metodoPago")}
                                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                            >
                                <option value="EFECTIVO">Efectivo</option>
                                <option value="TRANSFERENCIA">Transferencia bancaria</option>
                            </select>
                        </div>
                    </div>

                    {metodo === "TRANSFERENCIA" && (
                        <div>
                            <label htmlFor="payment-reference" className="text-label text-dark">Referencia bancaria <span className="text-red-600">*</span></label>
                            <div className="relative mt-1">
                                <LuCreditCard aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    id="payment-reference"
                                    {...register("referenciaBancaria")}
                                    maxLength={30}
                                    autoComplete="off"
                                    placeholder="Entre 5 y 30 caracteres"
                                    aria-invalid={Boolean(errors.referenciaBancaria)}
                                    aria-describedby={errors.referenciaBancaria ? "payment-reference-error" : "payment-reference-help"}
                                    className={`w-full rounded-lg border py-2.5 pl-9 pr-3 text-main outline-none focus:ring-2 focus:ring-primary/20 ${errors.referenciaBancaria ? "border-red-500" : "border-gray-300 focus:border-primary"}`}
                                />
                            </div>
                            {errors.referenciaBancaria ? (
                                <p id="payment-reference-error" role="alert" className="mt-1 text-footer text-red-600">{errors.referenciaBancaria.message}</p>
                            ) : (
                                <p id="payment-reference-help" className="mt-1 text-footer text-gray-500">Obligatoria para transferencias; solo letras, números y guiones.</p>
                            )}
                        </div>
                    )}

                    <div>
                        <label htmlFor="payment-proof-url" className="text-label text-dark">URL del comprobante <span className="text-footer font-normal text-gray-500">(opcional)</span></label>
                        <input
                            id="payment-proof-url"
                            {...register("comprobanteUrl")}
                            type="url"
                            inputMode="url"
                            placeholder="https://..."
                            aria-invalid={Boolean(errors.comprobanteUrl)}
                            aria-describedby={errors.comprobanteUrl ? "payment-proof-error" : "payment-proof-help"}
                            className={`mt-1 w-full rounded-lg border px-3 py-2.5 text-main outline-none focus:ring-2 focus:ring-primary/20 ${errors.comprobanteUrl ? "border-red-500" : "border-gray-300 focus:border-primary"}`}
                        />
                        {errors.comprobanteUrl ? (
                            <p id="payment-proof-error" role="alert" className="mt-1 text-footer text-red-600">{errors.comprobanteUrl.message}</p>
                        ) : (
                            <p id="payment-proof-help" className="mt-1 text-footer text-gray-500">La API actual recibe una URL; acepta enlaces HTTP o HTTPS.</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="payment-notes" className="text-label text-dark">Observaciones <span className="text-footer font-normal text-gray-500">(opcional)</span></label>
                        <textarea
                            id="payment-notes"
                            {...register("observaciones")}
                            maxLength={300}
                            rows={3}
                            aria-invalid={Boolean(errors.observaciones)}
                            aria-describedby={errors.observaciones ? "payment-notes-error" : "payment-notes-count"}
                            className={`mt-1 w-full resize-y rounded-lg border px-3 py-2.5 text-main outline-none focus:ring-2 focus:ring-primary/20 ${errors.observaciones ? "border-red-500" : "border-gray-300 focus:border-primary"}`}
                        />
                        {errors.observaciones ? (
                            <p id="payment-notes-error" role="alert" className="mt-1 text-footer text-red-600">{errors.observaciones.message}</p>
                        ) : (
                            <p id="payment-notes-count" className="text-right text-footer text-gray-500">{observaciones.length}/300</p>
                        )}
                    </div>

                    {Object.keys(errors).length > 0 && (
                        <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-footer text-red-700">
                            <LuCircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                            Revise los campos indicados antes de registrar el pago.
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                        <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2.5 text-main font-medium text-gray-700 hover:bg-gray-50">Cancelar</button>
                        <button type="submit" disabled={isSubmitting || !summary.saldoPendiente} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-main font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
                            {isSubmitting && <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
                            Registrar pago
                        </button>
                    </div>
                </form>
            )}
        </ModalShell>
    );
}

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { LuCircleAlert, LuLoaderCircle } from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import { extractErrorMessage } from "@/utils/error.utils";
import { paymentApi } from "../api/payment.service";
import { cancelPaymentSchema, type CancelPaymentInput } from "../schema/payment.schema";

interface Props {
    pagoId: number;
    onClose: () => void;
    onCancelled: () => void;
}

export default function CancelPaymentModal({ pagoId, onClose, onCancelled }: Props) {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm<CancelPaymentInput>({
        resolver: zodResolver(cancelPaymentSchema),
        mode: "onChange",
        defaultValues: { motivoAnulacion: "" },
    });
    const motivo = useWatch({ control, name: "motivoAnulacion" }) ?? "";

    const submit = async (data: CancelPaymentInput) => {
        try {
            await paymentApi.cancelPayment(pagoId, data.motivoAnulacion.trim());
            toast.success("Pago anulado correctamente");
            onCancelled();
        } catch (error) {
            toast.error(extractErrorMessage(error));
        }
    };

    return (
        <ModalShell title="Anular pago" subtitle={`Transacción #${pagoId}`} onClose={onClose}>
            <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
                    <LuCircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                        <p className="text-main font-semibold">Esta acción revertirá el monto del saldo.</p>
                        <p className="mt-1 text-footer">La transacción permanecerá en el historial y el motivo se registrará para auditoría.</p>
                    </div>
                </div>

                <div>
                    <label htmlFor="payment-cancellation-reason" className="text-label text-dark">
                        Motivo de anulación <span className="text-red-600">*</span>
                    </label>
                    <textarea
                        id="payment-cancellation-reason"
                        {...register("motivoAnulacion")}
                        minLength={10}
                        maxLength={300}
                        rows={4}
                        placeholder="Describa el error o la causa de la reversión (mínimo 10 caracteres)"
                        aria-invalid={Boolean(errors.motivoAnulacion)}
                        aria-describedby={errors.motivoAnulacion ? "payment-cancellation-error" : "payment-cancellation-count"}
                        className={`mt-1 w-full resize-y rounded-lg border px-3 py-2.5 text-main outline-none focus:ring-2 focus:ring-red-500/20 ${errors.motivoAnulacion ? "border-red-500" : "border-gray-300 focus:border-red-500"}`}
                    />
                    <div className="mt-1 flex items-start justify-between gap-3">
                        {errors.motivoAnulacion ? (
                            <p id="payment-cancellation-error" role="alert" className="text-footer text-red-600">{errors.motivoAnulacion.message}</p>
                        ) : (
                            <p className="text-footer text-gray-500">El motivo debe tener entre 10 y 300 caracteres.</p>
                        )}
                        <p id="payment-cancellation-count" className={`shrink-0 text-footer ${motivo.trim().length > 300 ? "text-red-600" : "text-gray-500"}`}>
                            {motivo.length}/300
                        </p>
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                    <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-lg border border-gray-300 px-4 py-2.5 text-main font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60">
                        Mantener pago
                    </button>
                    <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-main font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60">
                        {isSubmitting && <LuLoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
                        Confirmar anulación
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}

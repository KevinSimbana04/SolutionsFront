import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { LuLoaderCircle, LuMessageSquare, LuSend } from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import { extractErrorMessage } from "@/utils/error.utils";
import { reviewApi } from "../api/review.service";
import { reviewSchema, type ReviewInput } from "../schema/review.schema";
import type { ReviewResponse } from "../types";
import StarRatingInput from "./StarRatingInput";

interface Props {
    ordenId: number;
    codigoOrden: string;
    onClose: () => void;
    onCreated: (review: ReviewResponse) => void;
}

export default function CreateReviewModal({ ordenId, codigoOrden, onClose, onCreated }: Props) {
    const {
        control,
        setValue,
        handleSubmit,
        register,
        formState: { errors, isSubmitting },
    } = useForm<ReviewInput>({
        resolver: zodResolver(reviewSchema),
        mode: "onChange",
        defaultValues: { calificacion: 0, comentario: "" },
    });
    const calificacion = useWatch({ control, name: "calificacion" }) ?? 0;
    const comentario = useWatch({ control, name: "comentario" }) ?? "";

    const submit = async (data: ReviewInput) => {
        try {
            const review = await reviewApi.createOrderReview(ordenId, data);
            toast.success("¡Gracias por compartir tu experiencia!");
            onCreated(review);
        } catch (error) {
            toast.error(extractErrorMessage(error));
        }
    };

    return (
        <ModalShell
            title="Calificar servicio"
            subtitle={`Orden ${codigoOrden}`}
            onClose={() => {
                if (!isSubmitting) onClose();
            }}
        >
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-primary">
                    <LuMessageSquare className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-main text-gray-700">
                    Tu opinión nos ayuda a mejorar la atención y el servicio técnico.
                </p>
            </div>

            <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
                <div>
                    <StarRatingInput
                        value={calificacion}
                        onChange={(value) => setValue("calificacion", value, {
                            shouldValidate: true,
                            shouldDirty: true,
                            shouldTouch: true,
                        })}
                    />
                    {errors.calificacion && (
                        <p role="alert" className="mt-1 text-footer font-medium text-red-600">
                            {errors.calificacion.message}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor="review-comentario" className="text-label text-gray-700">
                        Comentario <span className="font-normal text-gray-500">(opcional)</span>
                    </label>
                    <textarea
                        id="review-comentario"
                        rows={5}
                        maxLength={500}
                        placeholder="Cuéntanos qué te pareció la atención recibida..."
                        aria-invalid={Boolean(errors.comentario)}
                        aria-describedby={errors.comentario ? "review-comentario-error" : "review-comentario-count"}
                        {...register("comentario")}
                        className={`mt-1 w-full resize-y rounded-xl border bg-white px-3 py-2.5 text-main outline-none transition focus:ring-2 ${errors.comentario ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-300 focus:border-primary focus:ring-primary/15"}`}
                    />
                    {errors.comentario ? (
                        <p id="review-comentario-error" role="alert" className="mt-1 text-footer text-red-600">
                            {errors.comentario.message}
                        </p>
                    ) : (
                        <p id="review-comentario-count" className="mt-1 text-right text-footer text-gray-500">
                            {comentario.length}/500 caracteres
                        </p>
                    )}
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-main font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-main font-semibold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting
                            ? <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                            : <LuSend className="h-4 w-4" aria-hidden="true" />}
                        {isSubmitting ? "Enviando reseña..." : "Enviar reseña"}
                    </button>
                </div>
            </form>
        </ModalShell>
    );
}

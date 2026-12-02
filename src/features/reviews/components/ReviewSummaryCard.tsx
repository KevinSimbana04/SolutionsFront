import { LuStar, LuUserRound } from "react-icons/lu";

import { formatearFechaHora } from "@/utils/date.utils";
import type { ReviewResponse } from "../types";

export default function ReviewSummaryCard({ review }: { review: ReviewResponse }) {
    const rating = Number.isInteger(review.calificacion)
        ? Math.min(5, Math.max(0, review.calificacion))
        : 0;

    return (
        <article className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-footer font-semibold uppercase tracking-wide text-amber-800">Tu reseña</p>
                    <div className="mt-2 flex items-center gap-1" aria-label={`${rating} de 5 estrellas`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <LuStar
                                key={star}
                                className={`h-5 w-5 ${star <= rating ? "text-amber-500" : "text-gray-300"}`}
                                fill={star <= rating ? "currentColor" : "none"}
                                aria-hidden="true"
                            />
                        ))}
                        <span className="ml-1 text-main font-semibold text-dark">{rating}/5</span>
                    </div>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-footer font-medium text-gray-600">
                    <LuUserRound className="h-4 w-4 text-secondary" aria-hidden="true" />
                    Servicio técnico
                </div>
            </div>
            <p className="mt-4 whitespace-pre-line text-main text-gray-700">
                {review.comentario?.trim() || "No agregaste un comentario."}
            </p>
            <p className="mt-4 border-t border-amber-100 pt-3 text-footer text-gray-500">
                Atención de {review.tecnicoNombreCompleto} · {formatearFechaHora(review.fechaCreacion)}
            </p>
        </article>
    );
}

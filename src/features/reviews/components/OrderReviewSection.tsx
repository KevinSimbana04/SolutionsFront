import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { LuLoaderCircle, LuRefreshCw, LuStar } from "react-icons/lu";
import { toast } from "react-toastify";

import { extractErrorMessage } from "@/utils/error.utils";
import { reviewApi } from "../api/review.service";
import type { ReviewResponse } from "../types";
import CreateReviewModal from "./CreateReviewModal";
import ReviewSummaryCard from "./ReviewSummaryCard";

type ReviewData = {
    ordenId: number;
    status: "loading" | "notFound" | "loaded" | "error";
    review: ReviewResponse | null;
};

interface OrderReviewSectionProps {
    ordenId: number;
    codigoOrden: string;
    isEligible: boolean;
}

export default function OrderReviewSection({
    ordenId,
    codigoOrden,
    isEligible,
}: OrderReviewSectionProps) {
    const [reviewData, setReviewData] = useState<ReviewData | null>(null);
    const [retryKey, setRetryKey] = useState(0);
    const [showReview, setShowReview] = useState(false);
    const reviewState = !isEligible
        ? "notEligible"
        : reviewData?.ordenId === ordenId
            ? reviewData.status
            : "loading";
    const review = reviewData?.ordenId === ordenId ? reviewData.review : null;

    useEffect(() => {
        if (!isEligible) return;

        let active = true;
        reviewApi.getOrderReview(ordenId)
            .then((response) => {
                if (active) {
                    setReviewData({ ordenId, status: "loaded", review: response });
                }
            })
            .catch((error: unknown) => {
                if (!active) return;
                const message = isAxiosError<{ mensaje?: string }>(error)
                    ? error.response?.data?.mensaje
                    : undefined;
                const notFound = isAxiosError(error)
                    && error.response?.status === 400
                    && message?.toLocaleLowerCase().includes("no existe reseña registrada");

                setReviewData({
                    ordenId,
                    status: notFound ? "notFound" : "error",
                    review: null,
                });
                if (!notFound) {
                    toast.error(extractErrorMessage(error));
                }
            });
        return () => {
            active = false;
        };
    }, [ordenId, isEligible, retryKey]);

    const retry = () => {
        setReviewData({ ordenId, status: "loading", review: null });
        setRetryKey((key) => key + 1);
    };

    return (
        <section className="mb-5" aria-label="Reseña del servicio">
            {reviewState === "notEligible" ? (
                <p className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-main text-blue-700">
                    <LuStar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    La calificación se habilitará tras la entrega física del equipo.
                </p>
            ) : reviewState === "loading" ? (
                <div role="status" className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-main text-gray-600">
                    <LuLoaderCircle className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
                    Consultando reseña...
                </div>
            ) : reviewState === "error" ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-main text-red-800">
                    <p>No se pudo consultar la reseña de esta orden.</p>
                    <button
                        type="button"
                        onClick={retry}
                        className="mt-2 inline-flex items-center gap-2 font-semibold underline"
                    >
                        <LuRefreshCw className="h-4 w-4" aria-hidden="true" />
                        Reintentar
                    </button>
                </div>
            ) : reviewState === "loaded" && review ? (
                <ReviewSummaryCard review={review} />
            ) : reviewState === "notFound" ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div>
                        <p className="text-main font-semibold text-amber-900">¿Cómo fue el servicio?</p>
                        <p className="mt-1 text-footer text-amber-800">
                            Comparte tu experiencia con nuestro equipo técnico.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowReview(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-main font-semibold text-white transition-colors hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:ring-offset-2"
                    >
                        <LuStar className="h-4 w-4" aria-hidden="true" />
                        Calificar servicio
                    </button>
                </div>
            ) : null}

            {showReview && (
                <CreateReviewModal
                    ordenId={ordenId}
                    codigoOrden={codigoOrden}
                    onClose={() => setShowReview(false)}
                    onCreated={(createdReview) => {
                        setShowReview(false);
                        setReviewData({
                            ordenId,
                            status: "loaded",
                            review: createdReview,
                        });
                    }}
                />
            )}
        </section>
    );
}

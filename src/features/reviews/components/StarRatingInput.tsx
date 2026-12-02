import { useRef, type KeyboardEvent } from "react";
import { LuStar } from "react-icons/lu";

interface Props {
    value: number;
    onChange: (value: number) => void;
}

const labels = ["", "Muy malo", "Malo", "Regular", "Bueno", "Excelente"];

export default function StarRatingInput({ value, onChange }: Props) {
    const starRefs = useRef<Array<HTMLButtonElement | null>>([]);

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, star: number) => {
        let nextRating: number | null = null;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            nextRating = Math.min(5, star + 1);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            nextRating = Math.max(1, star - 1);
        } else if (event.key === "Home") {
            nextRating = 1;
        } else if (event.key === "End") {
            nextRating = 5;
        }

        if (nextRating === null) return;
        event.preventDefault();
        onChange(nextRating);
        starRefs.current[nextRating - 1]?.focus();
    };

    return (
        <div>
            <p id="review-rating-label" className="text-label text-gray-700">
                Calificación <span className="text-red-600" aria-hidden="true">*</span>
            </p>
            <div
                role="radiogroup"
                aria-labelledby="review-rating-label"
                className="mt-2 flex w-fit gap-1 rounded-xl border border-amber-100 bg-amber-50/60 p-2"
            >
                {[1, 2, 3, 4, 5].map((star) => {
                    const selected = value === star;
                    return (
                        <button
                            key={star}
                            ref={(element) => { starRefs.current[star - 1] = element; }}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={`${star} de 5 estrellas: ${labels[star]}`}
                            tabIndex={selected || (value === 0 && star === 1) ? 0 : -1}
                            onClick={() => onChange(star)}
                            onKeyDown={(event) => handleKeyDown(event, star)}
                            className={`rounded-lg p-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 ${star <= value ? "text-amber-500" : "text-gray-300 hover:text-amber-400"}`}
                        >
                            <LuStar
                                className="h-7 w-7"
                                fill={star <= value ? "currentColor" : "none"}
                                aria-hidden="true"
                            />
                        </button>
                    );
                })}
            </div>
            <p className="mt-2 text-footer text-gray-600" aria-live="polite">
                {value > 0 ? labels[value] : "Selecciona de 1 a 5 estrellas"}
            </p>
        </div>
    );
}

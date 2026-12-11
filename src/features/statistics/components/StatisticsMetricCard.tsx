import type { ComponentType } from "react";

interface StatisticsMetricCardProps {
    label: string;
    value: string | number;
    description?: string;
    icon: ComponentType<{ className?: string }>;
    accent?: string;
}

export default function StatisticsMetricCard({
    label,
    value,
    description,
    icon: Icon,
    accent = "bg-blue-50 text-primary",
}: StatisticsMetricCardProps) {
    return (
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-main font-medium text-gray-600">
                        {label}
                    </p>
                    <p className="mt-2 text-h2 text-dark">{value}</p>
                    {description && (
                        <p className="mt-1 text-footer text-gray-500">
                            {description}
                        </p>
                    )}
                </div>
                <span className={`rounded-xl p-3 ${accent}`}>
                    <Icon className="h-5 w-5" />
                </span>
            </div>
        </article>
    );
}

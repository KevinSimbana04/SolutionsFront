import type { ReactNode } from "react";

interface PageHeaderProps {
    category?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
}

export default function PageHeader({
    category,
    title,
    description,
    actions,
}: PageHeaderProps) {
    return (
        <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
                {category && (
                    <p className="text-footer font-semibold uppercase tracking-wide text-primary">
                        {category}
                    </p>
                )}

                <h1
                    className={
                        category
                            ? "mt-1 text-h1 text-dark"
                            : "text-h1 text-dark"
                    }
                >
                    {title}
                </h1>

                {description && (
                    <p className="mt-2 text-main text-gray-500">
                        {description}
                    </p>
                )}
            </div>

            {actions && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </header>
    );
}
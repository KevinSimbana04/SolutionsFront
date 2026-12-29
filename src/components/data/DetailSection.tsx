import type { ReactNode } from 'react';

export interface DetailItem {
    label: string;
    value: ReactNode;
    preserveWhitespace?: boolean;
    fullWidth?: boolean;
}

interface DetailSectionProps {
    title: string;
    items?: ReadonlyArray<DetailItem>;
    children?: ReactNode;
}

export default function DetailSection({
    title,
    items,
    children,
}: DetailSectionProps) {
    return (
        <section className="rounded-xl bg-slate-50 px-5 py-4">
            <h4 className="mb-3 text-h3 text-secondary">{title}</h4>
            {items && items.length > 0 && (
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {items.map(({ label, value, preserveWhitespace, fullWidth }) => (
                        <div key={label} className={fullWidth ? 'sm:col-span-2' : undefined}>
                            <dt className="text-label text-secondary">{label}</dt>
                            <dd
                                className={`mt-1 break-words text-main text-dark ${
                                    preserveWhitespace ? 'whitespace-pre-wrap' : ''
                                }`}
                            >
                                {value ?? 'No disponible'}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
            {children}
        </section>
    );
}

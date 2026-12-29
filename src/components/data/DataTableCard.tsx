import type { ReactNode } from 'react';

export interface TableColumn {
    label: string;
    align?: 'left' | 'right';
}

interface DataTableCardProps {
    title: string;
    description?: string;
    toolbar?: ReactNode;
    footer?: ReactNode;
    columns: ReadonlyArray<TableColumn>;
    minWidthClass?: string;
    children: ReactNode;
}

export default function DataTableCard({
    title,
    description,
    toolbar,
    footer,
    columns,
    minWidthClass = 'min-w-[760px]',
    children,
}: DataTableCardProps) {
    return (
        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-5">
                <div>
                    <h2 className="text-h2 text-dark">{title}</h2>
                    {description && (
                        <p className="mt-1 text-footer text-gray-500">{description}</p>
                    )}
                </div>
                {toolbar}
            </div>

            <div className="overflow-x-auto">
                <table className={`w-full ${minWidthClass} text-left`}>
                    <thead className="bg-gray-50 text-table uppercase text-gray-500">
                        <tr>
                            {columns.map(({ label, align }) => (
                                <th
                                    key={label}
                                    className={`px-6 py-3 ${align === 'right' ? 'text-right' : ''}`}
                                >
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-main">
                        {children}
                    </tbody>
                </table>
            </div>

            {footer}
        </section>
    );
}

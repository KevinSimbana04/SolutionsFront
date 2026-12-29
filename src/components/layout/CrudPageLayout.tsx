import type { ReactNode } from 'react';
import { PageHeader } from '@/components/ui';

interface CrudPageLayoutProps {
    category?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}

export default function CrudPageLayout({
    category,
    title,
    description,
    actions,
    children,
}: CrudPageLayoutProps) {
    return (
        <div className="w-full space-y-8">
            <PageHeader
                category={category}
                title={title}
                description={description}
                actions={actions}
            />
            {children}
        </div>
    );
}

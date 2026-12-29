import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/ui';

interface AuthCardLayoutProps {
    subtitle?: string;
    children: ReactNode;
}

export default function AuthCardLayout({
    subtitle = 'Soluciones Inteligentes en Tecnología',
    children,
}: AuthCardLayoutProps) {
    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-primary via-secondary to-accent p-4 font-sans sm:p-8">
            <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-10">
                <BrandLogo centered subtitle={subtitle} className="mb-6" />
                {children}
            </section>
        </main>
    );
}

import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/ui';

interface AuthSplitLayoutProps {
    title: string;
    description?: string;
    imageSrc?: string;
    subtitle?: string;
    children: ReactNode;
}

export default function AuthSplitLayout({
    title,
    description,
    imageSrc,
    subtitle = 'Soluciones Inteligentes en Tecnología',
    children,
}: AuthSplitLayoutProps) {
    return (
        <div className="flex min-h-screen w-full select-none bg-white font-sans">
            <div className="flex w-full flex-col justify-between p-8 sm:p-12 md:p-16 lg:w-1/2">
                <BrandLogo subtitle={subtitle} />

                <div className="mx-auto my-auto w-full max-w-sm py-8">
                    <h1 className="text-center text-h1 text-dark">{title}</h1>
                    {description && (
                        <p className="mb-8 mt-1 text-center text-footer text-gray-500">
                            {description}
                        </p>
                    )}
                    {children}
                </div>

                <div className="hidden h-6 lg:block" />
            </div>

            {imageSrc ? (
                <div className="hidden overflow-hidden lg:block lg:w-1/2">
                    <img
                        src={imageSrc}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-cover"
                    />
                </div>
            ) : (
                <div className="hidden lg:flex lg:w-1/2 bg-primary" />
            )}
        </div>
    );
}

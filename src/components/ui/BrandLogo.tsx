interface BrandLogoProps {
    subtitle?: string;
    centered?: boolean;
    iconSize?: 'sm' | 'md';
    className?: string;
}

export default function BrandLogo({
    subtitle,
    centered = false,
    iconSize = 'md',
    className = '',
}: BrandLogoProps) {
    const iconClasses = iconSize === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

    if (centered) {
        return (
            <div className={`flex flex-col items-center text-center ${className}`}>
                <div className="flex items-center gap-2">
                    <img
                        src="/logo-int2.ico"
                        alt="Logo de INT-SOLUTIONS"
                        className={`${iconClasses} object-contain`}
                    />
                    <span className="text-lg font-bold leading-tight tracking-tight text-dark">
                        INT-SOLUTIONS
                    </span>
                </div>
                {subtitle && (
                    <span className="mt-1 text-xs font-normal leading-tight text-secondary">
                        {subtitle}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <img
                src="/logo-int2.ico"
                alt="Logo de INT-SOLUTIONS"
                className={`${iconClasses} object-contain`}
            />
            <div className="flex flex-col">
                <span className="text-lg font-bold leading-tight tracking-tight text-dark">
                    INT-SOLUTIONS
                </span>
                {subtitle && (
                    <span className="text-xs font-normal leading-tight text-secondary">
                        {subtitle}
                    </span>
                )}
            </div>
        </div>
    );
}

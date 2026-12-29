import { useState, type ComponentPropsWithRef } from 'react';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';
import { Input } from '@/components/ui';

type BaseInputProps = Omit<ComponentPropsWithRef<typeof Input>, 'type'>;

interface PasswordInputProps extends BaseInputProps {
    visible?: boolean;
    onToggleVisibility?: () => void;
    showToggle?: boolean;
}

export default function PasswordInput({
    visible,
    onToggleVisibility,
    showToggle = true,
    className = '',
    ...props
}: PasswordInputProps) {
    const [internalVisible, setInternalVisible] = useState(false);

    const isControlled = visible !== undefined;
    const isVisible = isControlled ? visible : internalVisible;

    const handleToggle = () => {
        if (onToggleVisibility) {
            onToggleVisibility();
        } else {
            setInternalVisible((prev) => !prev);
        }
    };

    if (!showToggle) {
        return (
            <Input
                type={isVisible ? 'text' : 'password'}
                className={className}
                {...props}
            />
        );
    }

    return (
        <div className="relative">
            <Input
                type={isVisible ? 'text' : 'password'}
                className={`pr-10 ${className}`}
                {...props}
            />
            <button
                type="button"
                onClick={handleToggle}
                aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-primary hover:text-primary-hover cursor-pointer"
                tabIndex={-1}
            >
                {isVisible ? (
                    <FaRegEyeSlash className="h-4 w-4" />
                ) : (
                    <FaRegEye className="h-4 w-4" />
                )}
            </button>
        </div>
    );
}

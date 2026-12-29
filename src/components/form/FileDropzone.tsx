import type { ChangeEvent } from 'react';

interface FileDropzoneProps {
    id: string;
    inputKey?: number;
    accept?: string;
    fileName?: string;
    onFileSelect: (file?: File) => void;
    hasError?: boolean;
    promptText?: string;
    formatHint?: string;
    buttonLabel?: string;
    emptyText?: string;
}

export default function FileDropzone({
    id,
    inputKey = 0,
    accept = 'image/jpeg,image/png',
    fileName = '',
    onFileSelect,
    hasError = false,
    promptText = 'Arrastra una fotografía aquí',
    formatHint = 'JPG o PNG',
    buttonLabel = 'Seleccionar fotografía',
    emptyText = 'No se ha seleccionado ningún archivo.',
}: FileDropzoneProps) {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        onFileSelect(event.target.files?.[0]);
    };

    return (
        <label
            htmlFor={id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
                event.preventDefault();
                onFileSelect(event.dataTransfer.files[0]);
            }}
            className={`relative flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-blue-50/60 px-3 py-3 text-center transition-colors focus-within:ring-1 ${
                hasError
                    ? 'border-red-500 focus-within:ring-red-500'
                    : 'border-primary/40 hover:border-primary focus-within:border-primary focus-within:ring-primary'
            }`}
        >
            <input
                key={inputKey}
                id={id}
                type="file"
                accept={accept}
                aria-invalid={hasError || undefined}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={handleChange}
            />
            <span className="text-sm text-gray-700">
                {fileName || promptText}
            </span>
            {formatHint && (
                <span className="mt-1 text-xs text-gray-500">{formatHint}</span>
            )}
            <span className="mt-2 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-primary">
                {buttonLabel}
            </span>
            {!fileName && emptyText && (
                <span className="mt-1 text-xs text-gray-500">{emptyText}</span>
            )}
        </label>
    );
}

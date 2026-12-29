import type { FormEvent } from 'react';
import { FormField } from '@/components/form';
import { Button, Modal, Textarea } from '@/components/ui';

interface DeactivateModalProps {
    targetName: string;
    motivo: string;
    onMotivoChange: (value: string) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onClose: () => void;
    isSubmitting: boolean;
    fieldId?: string;
    confirmLabel?: string;
    submittingLabel?: string;
    placeholder?: string;
}

export default function DeactivateModal({
    targetName,
    motivo,
    onMotivoChange,
    onSubmit,
    onClose,
    isSubmitting,
    fieldId = 'motivo-desactivacion',
    confirmLabel = 'Desactivar cuenta',
    submittingLabel = 'Desactivando...',
    placeholder = 'Motivo de desactivación',
}: DeactivateModalProps) {
    return (
        <Modal title="Desactivar cuenta" onClose={onClose}>
            <form onSubmit={onSubmit} className="px-6 py-5">
                <p className="mb-4 text-main text-gray-600">
                    Indica por qué se desactivará la cuenta de {targetName}.
                </p>
                <FormField label="Motivo" htmlFor={fieldId}>
                    <Textarea
                        id={fieldId}
                        value={motivo}
                        onChange={(event) => onMotivoChange(event.target.value)}
                        rows={3}
                        placeholder={placeholder}
                        required
                    />
                </FormField>
                <div className="mt-4 flex justify-end gap-3">
                    <Button variant="secondary" size="sm" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        variant="danger"
                        size="sm"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? submittingLabel : confirmLabel}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

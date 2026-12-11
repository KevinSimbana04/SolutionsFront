import { LuHeadphones } from "react-icons/lu";

interface ChatQuickActionsProps {
    disabled: boolean;
    onTransfer: () => void;
}

export default function ChatQuickActions({
    disabled,
    onTransfer,
}: ChatQuickActionsProps) {
    return (
        <div className="border-t border-gray-100 bg-gray-50 px-3 py-2">
            <button
                type="button"
                onClick={onTransfer}
                disabled={disabled}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/20 bg-white px-3 py-2 text-footer font-semibold text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <LuHeadphones className="h-4 w-4" aria-hidden="true" />
                Hablar con un asesor
            </button>
        </div>
    );
}

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { LuLoaderCircle, LuSend } from "react-icons/lu";

interface ChatInputProps {
    disabled: boolean;
    isSending: boolean;
    onSend: (content: string) => Promise<boolean>;
}

export default function ChatInput({
    disabled,
    isSending,
    onSend,
}: ChatInputProps) {
    const [content, setContent] = useState("");
    const isDisabled = disabled || isSending;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedContent = content.trim();

        if (!trimmedContent || isDisabled) return;

        const wasSent = await onSend(trimmedContent);
        if (wasSent) setContent("");
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="border-t border-gray-200 bg-white p-3"
        >
            <div className="flex items-end gap-2 rounded-xl border border-gray-300 bg-white p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isDisabled}
                    maxLength={500}
                    rows={1}
                    aria-label="Mensaje para el chatbot"
                    placeholder={
                        isDisabled
                            ? "La conversación no está disponible"
                            : "Escribe tu mensaje..."
                    }
                    className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-main text-dark outline-none disabled:cursor-not-allowed disabled:text-gray-400"
                />
                <button
                    type="submit"
                    disabled={isDisabled || !content.trim()}
                    aria-label="Enviar mensaje"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                    {isSending ? (
                        <LuLoaderCircle
                            className="h-5 w-5 animate-spin"
                            aria-hidden="true"
                        />
                    ) : (
                        <LuSend className="h-5 w-5" aria-hidden="true" />
                    )}
                </button>
            </div>
            <p className="mt-1 text-right text-footer text-gray-400">
                {content.length}/500
            </p>
        </form>
    );
}
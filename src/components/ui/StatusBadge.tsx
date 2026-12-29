interface StatusBadgeProps {
    active: boolean;
    activeLabel?: string;
    inactiveLabel?: string;
    inactiveTone?: 'gray' | 'slate';
}

export default function StatusBadge({
    active,
    activeLabel = 'Activa',
    inactiveLabel = 'Inactiva',
    inactiveTone = 'gray',
}: StatusBadgeProps) {
    const inactiveClasses =
        inactiveTone === 'slate'
            ? 'bg-slate-200 text-slate-600'
            : 'bg-gray-100 text-gray-600';

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                active ? 'bg-green-100 text-green-700' : inactiveClasses
            }`}
        >
            {active ? activeLabel : inactiveLabel}
        </span>
    );
}

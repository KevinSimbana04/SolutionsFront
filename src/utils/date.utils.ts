import {
    formatearFecha as formatearFechaLib,
    formatearFechaHora,
    formatearMoneda,
    getTodayLocalDate,
} from '@/lib/text';

export function formatearFecha(fecha: string | null | undefined): string {
    return formatearFechaLib(fecha, 'Pendiente');
}

export { formatearFechaHora, getTodayLocalDate, formatearMoneda as formatCurrency };
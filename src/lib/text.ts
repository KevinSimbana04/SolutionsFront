const ROLE_LABELS: Record<string, string> = {
    ADMINISTRADOR: 'Administrador',
    ADMINISTRATIVO: 'Administrativo',
    TECNICO: 'Técnico',
    CLIENTE: 'Cliente',
};

export function normalizarTexto(valor: string): string {
    return valor
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase();
}

export function formatearFecha(
    fecha?: string | null,
    fallback = 'No disponible',
): string {
    if (!fecha) return fallback;

    const [fechaParte] = fecha.split('T');
    const partes = fechaParte.split('-').map(Number);
    if (partes.length === 3 && partes.every((parte) => Number.isFinite(parte) && parte > 0)) {
        const [anio, mes, dia] = partes;
        return new Date(anio, mes - 1, dia).toLocaleDateString();
    }

    const parsed = new Date(fecha);
    return Number.isNaN(parsed.getTime()) ? fallback : parsed.toLocaleDateString();
}

export function formatearFechaHora(
    fechaHora?: string | null,
    fallback = 'Pendiente',
): string {
    if (!fechaHora) return fallback;
    const parsed = new Date(fechaHora);
    return Number.isNaN(parsed.getTime()) ? fechaHora : parsed.toLocaleString();
}

export function getTodayLocalDate(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

export function formatearMoneda(monto: number): string {
    return `$${Number.isFinite(monto) ? monto.toFixed(2) : '0.00'}`;
}

export function formatearRol(rol?: string | null, fallback = 'Sin rol'): string {
    if (!rol) return fallback;
    return ROLE_LABELS[rol] ?? rol;
}

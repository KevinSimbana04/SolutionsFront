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
    const parsed = new Date(fecha);
    return Number.isNaN(parsed.getTime()) ? fallback : parsed.toLocaleDateString();
}

export function formatearRol(rol?: string | null, fallback = 'Sin rol'): string {
    if (!rol) return fallback;
    return ROLE_LABELS[rol] ?? rol;
}

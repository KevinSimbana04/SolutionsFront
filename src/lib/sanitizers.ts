export function soloDigitos(valor: string, maxLength?: number): string {
    const limpio = valor.replace(/\D/g, '');
    return maxLength !== undefined ? limpio.slice(0, maxLength) : limpio;
}

export function soloLetras(valor: string): string {
    return valor.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, '');
}

export function sanitizarUsuario(valor: string): string {
    return valor.replace(/[^a-zA-Z0-9_]/g, '');
}

export function sanitizarDireccion(valor: string): string {
    return valor.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,#/-]/g, '');
}

export function sanitizarMarca(valor: string): string {
    return valor.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.&-]/g, '');
}

export function sanitizarModelo(valor: string): string {
    return valor.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s./-]/g, '');
}

export function sanitizarTextoDescriptivo(valor: string): string {
    return valor.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:/()#-]/g, '');
}

export function sanitizarTextoTecnico(valor: string): string {
    return valor.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:()/#%+-]/g, '');
}

export function soloMontoDecimal(valor: string): string {
    const caracteresNumericos = valor.replace(/,/g, '.').replace(/[^\d.]/g, '');
    const puntoDecimal = caracteresNumericos.indexOf('.');
    if (puntoDecimal < 0) return caracteresNumericos;

    return `${caracteresNumericos.slice(0, puntoDecimal + 1)}${caracteresNumericos
        .slice(puntoDecimal + 1)
        .replace(/\./g, '')
        .slice(0, 2)}`;
}

export { apiClient } from './axios';
export { getErrorMessage } from './errors';
export {
    sanitizarDireccion,
    sanitizarMarca,
    sanitizarModelo,
    sanitizarTextoDescriptivo,
    sanitizarTextoTecnico,
    sanitizarUsuario,
    soloDigitos,
    soloLetras,
    soloMontoDecimal,
} from './sanitizers';
export {
    formatearFecha,
    formatearFechaHora,
    formatearMoneda,
    formatearRol,
    getTodayLocalDate,
    normalizarTexto,
} from './text';

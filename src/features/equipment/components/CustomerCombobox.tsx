import { useState, type KeyboardEvent } from 'react';
import { FormField } from '@/components/form';
import { Input } from '@/components/ui';
import type { ClienteResponse } from '@/features/customer/types';
import { normalizarTexto } from '@/lib';

interface CustomerComboboxProps {
    clientes: ClienteResponse[];
    isLoading: boolean;
    selectedClientId: string;
    onSelectClient: (clientId: string) => void;
    onClearClient: () => void;
    error?: string;
}

export default function CustomerCombobox({
    clientes,
    isLoading,
    selectedClientId,
    onSelectClient,
    onClearClient,
    error,
}: CustomerComboboxProps) {
    const [busqueda, setBusqueda] = useState('');
    const [listaAbierta, setListaAbierta] = useState(false);
    const [activoIndex, setActivoIndex] = useState(0);

    const clientesFiltrados = busqueda.trim()
        ? clientes
            .filter((cliente) => {
                const filtro = normalizarTexto(busqueda.trim());
                const datos = normalizarTexto(
                    `${cliente.nombres} ${cliente.apellidos} ${cliente.identificacion}`,
                );
                return datos.includes(filtro);
            })
            .slice(0, 8)
        : [];

    const clienteSeleccionado = clientes.find(
        (cliente) => String(cliente.clienteId) === selectedClientId,
    );

    const valorInput =
        busqueda ||
        (clienteSeleccionado
            ? `${clienteSeleccionado.nombres} ${clienteSeleccionado.apellidos} - ${clienteSeleccionado.identificacion}`
            : '');

    const seleccionar = (cliente: ClienteResponse) => {
        setBusqueda(`${cliente.nombres} ${cliente.apellidos} - ${cliente.identificacion}`);
        onSelectClient(String(cliente.clienteId));
        setListaAbierta(false);
    };

    const manejarTeclas = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setListaAbierta(false);
            return;
        }

        if (event.key === 'ArrowDown' && clientesFiltrados.length > 0) {
            event.preventDefault();
            setActivoIndex((index) =>
                listaAbierta ? Math.min(index + 1, clientesFiltrados.length - 1) : 0,
            );
            setListaAbierta(true);
        } else if (event.key === 'ArrowUp' && clientesFiltrados.length > 0) {
            event.preventDefault();
            setActivoIndex((index) =>
                listaAbierta ? Math.max(index - 1, 0) : clientesFiltrados.length - 1,
            );
            setListaAbierta(true);
        } else if (event.key === 'Enter' && listaAbierta && clientesFiltrados[activoIndex]) {
            event.preventDefault();
            seleccionar(clientesFiltrados[activoIndex]);
        }
    };

    return (
        <FormField
            label="Cliente propietario"
            htmlFor="equipo-cliente"
            error={error}
            helperText={
                !isLoading && clientes.length === 0
                    ? 'No hay clientes disponibles para asociar un equipo.'
                    : undefined
            }
            className="mb-3"
        >
            <Input
                id="equipo-cliente"
                type="search"
                role="combobox"
                aria-haspopup="listbox"
                aria-autocomplete="list"
                aria-controls="equipo-clientes-opciones"
                aria-expanded={listaAbierta && clientesFiltrados.length > 0}
                aria-activedescendant={
                    listaAbierta && clientesFiltrados[activoIndex]
                        ? `equipo-cliente-opcion-${clientesFiltrados[activoIndex].clienteId}`
                        : undefined
                }
                hasError={Boolean(error)}
                autoComplete="off"
                value={valorInput}
                onChange={(event) => {
                    setBusqueda(event.target.value);
                    onClearClient();
                    setActivoIndex(0);
                    setListaAbierta(true);
                }}
                onFocus={() => setListaAbierta(busqueda.trim().length > 0)}
                onBlur={() => setListaAbierta(false)}
                onKeyDown={manejarTeclas}
                disabled={isLoading || clientes.length === 0}
                placeholder={
                    isLoading
                        ? 'Cargando clientes...'
                        : 'Buscar por nombre o identificación'
                }
                className="bg-white"
            />

            {listaAbierta && clientesFiltrados.length > 0 && (
                <ul
                    id="equipo-clientes-opciones"
                    role="listbox"
                    className="relative z-10 mt-1 max-h-56 overflow-y-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg"
                >
                    {clientesFiltrados.map((cliente, index) => (
                        <li
                            id={`equipo-cliente-opcion-${cliente.clienteId}`}
                            key={cliente.clienteId}
                            role="option"
                            aria-selected={index === activoIndex}
                            onMouseDown={(event) => event.preventDefault()}
                            onMouseEnter={() => setActivoIndex(index)}
                            onClick={() => seleccionar(cliente)}
                            className={`cursor-pointer px-3 py-2 text-main hover:bg-blue-50 ${
                                index === activoIndex ? 'bg-blue-50' : ''
                            }`}
                        >
                            <span className="block font-medium text-dark">
                                {cliente.nombres} {cliente.apellidos}
                            </span>
                            <span className="block text-sm text-gray-500">
                                Identificación: {cliente.identificacion}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {listaAbierta && busqueda.trim() && clientesFiltrados.length === 0 && (
                <p
                    role="status"
                    className="mt-1 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500"
                >
                    No se encontraron clientes con ese nombre o identificación.
                </p>
            )}
        </FormField>
    );
}

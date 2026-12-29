import { useEffect, useState, type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';

import { FormField } from '@/components/form';
import { Button, Input, Select } from '@/components/ui';
import { clienteService } from '@/features/customer/api/customer.service';
import type { ClienteResponse } from '@/features/customer/types';
import { empleadoService } from '@/features/employee/api/employee.service';
import type { TecnicoDisponible } from '@/features/employee/types';
import { equipoService } from '@/features/equipment/api/equipment.service';
import type { EquipoResponse } from '@/features/equipment/types';
import { getErrorMessage, getTodayLocalDate } from '@/lib';

import { ordenService } from '../api/order.service';
import {
    crearOrdenSchema,
    type CrearOrdenFormData,
    type CrearOrdenFormInput,
} from '../schema/order.schema';

interface OrdenFormProps {
    onCreated?: () => void;
}

const valoresIniciales: CrearOrdenFormInput = {
    clienteId: '',
    equipoId: '',
    tecnicoId: '',
    fechaEstimadaEntrega: '',
};

export default function OrdenForm({ onCreated }: OrdenFormProps) {
    const [clientes, setClientes] = useState<ClienteResponse[]>([]);
    const [tecnicos, setTecnicos] = useState<TecnicoDisponible[]>([]);
    const [equipos, setEquipos] = useState<EquipoResponse[]>([]);
    const [clientesCargando, setClientesCargando] = useState(true);
    const [tecnicosCargando, setTecnicosCargando] = useState(true);
    const [equiposCargando, setEquiposCargando] = useState(false);
    const [clientesError, setClientesError] = useState(false);
    const [tecnicosError, setTecnicosError] = useState(false);
    const [equiposError, setEquiposError] = useState(false);

    const {
        control,
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<CrearOrdenFormInput, undefined, CrearOrdenFormData>({
        resolver: zodResolver(crearOrdenSchema),
        defaultValues: valoresIniciales,
    });

    const clienteIdSeleccionado = useWatch({ control, name: 'clienteId' });
    const clienteField = register('clienteId');

    const handleClienteChange = (event: ChangeEvent<HTMLSelectElement>) => {
        void clienteField.onChange(event);
        setValue('equipoId', '');
        setEquipos([]);
        setEquiposError(false);
        setEquiposCargando(Boolean(event.target.value));
    };

    useEffect(() => {
        let isCurrent = true;

        const cargarClientes = async () => {
            setClientesCargando(true);
            setClientesError(false);
            try {
                const data = await clienteService.listarClientes();
                if (isCurrent) {
                    setClientes(data.filter((cliente) => cliente.estadoCuenta));
                }
            } catch (error) {
                if (isCurrent) {
                    setClientesError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar los clientes.'));
                }
            } finally {
                if (isCurrent) setClientesCargando(false);
            }
        };

        const cargarTecnicos = async () => {
            setTecnicosCargando(true);
            setTecnicosError(false);
            try {
                const data = await empleadoService.listarTecnicos();
                if (isCurrent) setTecnicos(data);
            } catch (error) {
                if (isCurrent) {
                    setTecnicosError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar los técnicos.'));
                }
            } finally {
                if (isCurrent) setTecnicosCargando(false);
            }
        };

        void cargarClientes();
        void cargarTecnicos();

        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        let isCurrent = true;

        if (!clienteIdSeleccionado) {
            return () => {
                isCurrent = false;
            };
        }

        const cargarEquipos = async () => {
            setEquiposCargando(true);
            try {
                const data = await equipoService.listarEquipos(Number(clienteIdSeleccionado));
                if (isCurrent) setEquipos(data);
            } catch (error) {
                if (isCurrent) {
                    setEquiposError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar los equipos del cliente.'));
                }
            } finally {
                if (isCurrent) setEquiposCargando(false);
            }
        };

        void cargarEquipos();
        return () => {
            isCurrent = false;
        };
    }, [clienteIdSeleccionado, setValue]);

    const onSubmit = async (data: CrearOrdenFormData) => {
        try {
            const response = await ordenService.crearOrden(data);
            toast.success(`Orden ${response.codigo} creada correctamente.`);
            reset(valoresIniciales);
            setEquipos([]);
            setEquiposCargando(false);
            setEquiposError(false);
            onCreated?.();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo crear la orden.'));
        }
    };

    const opcionesCargando = clientesCargando || tecnicosCargando;
    const opcionesConError = clientesError || tecnicosError;

    return (
        <div>
            {opcionesConError && (
                <p className="mb-5 rounded-md bg-red-50 px-4 py-3 text-main text-red-700" role="alert">
                    No se pudieron cargar todas las opciones requeridas. Verifica los permisos y vuelve a intentarlo.
                </p>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <section aria-labelledby="orden-asignacion-title" className="mb-5">
                    <h4 id="orden-asignacion-title" className="mb-3 text-h3 text-primary">
                        Asignación de la orden
                    </h4>
                    <div className="grid gap-x-6 sm:grid-cols-2">
                        <FormField
                            label="Cliente"
                            htmlFor="orden-cliente"
                            error={errors.clienteId?.message}
                            className="mb-4"
                        >
                            <Select
                                id="orden-cliente"
                                hasError={Boolean(errors.clienteId)}
                                disabled={clientesCargando || clientesError || isSubmitting}
                                {...clienteField}
                                onChange={handleClienteChange}
                            >
                                <option value="">
                                    {clientesCargando ? 'Cargando clientes...' : 'Selecciona un cliente'}
                                </option>
                                {clientes.map((cliente) => (
                                    <option key={cliente.clienteId} value={cliente.clienteId}>
                                        {cliente.nombres} {cliente.apellidos} - {cliente.identificacion}
                                    </option>
                                ))}
                            </Select>
                        </FormField>

                        <FormField
                            label="Equipo"
                            htmlFor="orden-equipo"
                            error={
                                errors.equipoId?.message
                                ?? (equiposError ? 'No se pudieron cargar los equipos de este cliente.' : undefined)
                            }
                            helperText={
                                !equiposCargando && clienteIdSeleccionado && !equiposError && equipos.length === 0
                                    ? 'Este cliente no tiene equipos registrados.'
                                    : undefined
                            }
                            className="mb-4"
                        >
                            <Select
                                id="orden-equipo"
                                hasError={Boolean(errors.equipoId || equiposError)}
                                disabled={
                                    !clienteIdSeleccionado
                                    || equiposCargando
                                    || equiposError
                                    || isSubmitting
                                }
                                {...register('equipoId')}
                            >
                                <option value="">
                                    {!clienteIdSeleccionado
                                        ? 'Selecciona primero un cliente'
                                        : equiposCargando
                                            ? 'Cargando equipos...'
                                            : equiposError
                                                ? 'No se pudieron cargar los equipos'
                                                : 'Selecciona un equipo'}
                                </option>
                                {equipos.map((equipo) => (
                                    <option key={equipo.equipoId} value={equipo.equipoId}>
                                        {equipo.tipoEquipo} - {equipo.marca} {equipo.modelo} ({equipo.numeroSerie})
                                    </option>
                                ))}
                            </Select>
                        </FormField>

                        <FormField
                            label="Técnico asignado"
                            htmlFor="orden-tecnico"
                            error={errors.tecnicoId?.message}
                            helperText={
                                !tecnicosCargando && !tecnicosError && tecnicos.length === 0
                                    ? 'No hay técnicos activos disponibles.'
                                    : undefined
                            }
                            className="mb-4"
                        >
                            <Select
                                id="orden-tecnico"
                                hasError={Boolean(errors.tecnicoId)}
                                disabled={tecnicosCargando || tecnicosError || isSubmitting}
                                {...register('tecnicoId')}
                            >
                                <option value="">
                                    {tecnicosCargando ? 'Cargando técnicos...' : 'Selecciona un técnico'}
                                </option>
                                {tecnicos.map((tecnico) => (
                                    <option key={tecnico.empleadoId} value={tecnico.empleadoId}>
                                        {tecnico.nombres} {tecnico.apellidos}
                                    </option>
                                ))}
                            </Select>
                        </FormField>

                        <FormField
                            label="Fecha estimada de entrega"
                            htmlFor="orden-fecha-estimada"
                            error={errors.fechaEstimadaEntrega?.message}
                            className="mb-4"
                        >
                            <Input
                                id="orden-fecha-estimada"
                                type="date"
                                min={getTodayLocalDate()}
                                hasError={Boolean(errors.fechaEstimadaEntrega)}
                                disabled={isSubmitting}
                                {...register('fechaEstimadaEntrega')}
                            />
                        </FormField>
                    </div>
                </section>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <Button
                        variant="secondary"
                        onClick={() => {
                            reset(valoresIniciales);
                            setEquipos([]);
                            setEquiposError(false);
                        }}
                        disabled={isSubmitting || opcionesCargando}
                        className="w-full sm:w-auto"
                    >
                        Limpiar
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || opcionesCargando || opcionesConError}
                        className="w-full sm:w-auto"
                    >
                        {isSubmitting ? 'Creando orden...' : 'Crear orden'}
                    </Button>
                </div>
            </form>
        </div>
    );
}

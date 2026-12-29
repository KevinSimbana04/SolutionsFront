import { useEffect, useState, type FormEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import {
    DataTableCard,
    DeactivateModal,
    DetailSection,
    TableActionButtons,
    TableStateRow,
} from '@/components/data';
import { FormField } from '@/components/form';
import { Button, Input, Modal, SearchBar, Select, StatusBadge } from '@/components/ui';
import {
    formatearFecha,
    formatearRol,
    getErrorMessage,
    normalizarTexto,
    sanitizarDireccion,
    soloDigitos,
    soloLetras,
} from '@/lib';
import { empleadoService } from '../api/employee.service';
import { empleadoSchema, type EmpleadoFormData } from '../schema/employee.schema';
import type { EmpleadoResponse } from '../types';

interface EmpleadoTableProps {
    refreshKey?: number;
}

type ModalState =
    | { type: 'view'; empleado: EmpleadoResponse }
    | { type: 'edit'; empleado: EmpleadoResponse }
    | { type: 'deactivate'; empleado: EmpleadoResponse }
    | null;

const camposEditables = [
    { name: 'identificacion', label: 'Identificación', type: 'text' },
    { name: 'nombres', label: 'Nombres', type: 'text' },
    { name: 'apellidos', label: 'Apellidos', type: 'text' },
    { name: 'telefono', label: 'Teléfono', type: 'tel' },
    { name: 'correo', label: 'Correo electrónico', type: 'email' },
    { name: 'direccion', label: 'Dirección', type: 'text' },
    { name: 'cargo', label: 'Cargo', type: 'text' },
] as const;

const camposPersonales = camposEditables.filter(({ name }) =>
    name === 'identificacion' || name === 'nombres' || name === 'apellidos' || name === 'cargo',
);
const camposContacto = camposEditables.filter(({ name }) =>
    name === 'telefono' || name === 'correo' || name === 'direccion',
);
const seccionesCampos = [
    { title: 'Datos personales', fields: camposPersonales },
    { title: 'Contacto y permisos', fields: camposContacto },
];

export default function EmpleadoTable({ refreshKey = 0 }: EmpleadoTableProps) {
    const [empleados, setEmpleados] = useState<EmpleadoResponse[]>([]);
    const [busquedaEmpleado, setBusquedaEmpleado] = useState('');
    const [filtroEmpleado, setFiltroEmpleado] = useState('');
    const [reloadCount, setReloadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const [modal, setModal] = useState<ModalState>(null);
    const [motivo, setMotivo] = useState('');
    const [isDeactivating, setIsDeactivating] = useState(false);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EmpleadoFormData>({
        resolver: zodResolver(empleadoSchema),
    });

    const abrirVista = async (empleado: EmpleadoResponse) => {
        try {
            const detalle = await empleadoService.obtenerEmpleadoPorId(empleado.empleadoId);
            setModal({ type: 'view', empleado: detalle });
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudieron cargar los datos del empleado.'));
        }
    };

    useEffect(() => {
        let isCurrent = true;
        const cargarEmpleados = async () => {
            setIsLoading(true);
            setLoadError(false);
            try {
                const data = await empleadoService.listarEmpleados();
                if (isCurrent) setEmpleados(data);
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, 'No se pudieron cargar los empleados.'));
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };
        void cargarEmpleados();
        return () => { isCurrent = false; };
    }, [refreshKey, reloadCount]);

    const abrirEdicion = (empleado: EmpleadoResponse) => {
        reset({
            identificacion: empleado.identificacion,
            nombres: empleado.nombres,
            apellidos: empleado.apellidos,
            telefono: empleado.telefono,
            correo: empleado.correo,
            direccion: empleado.direccion,
            cargo: empleado.cargo,
            rol: empleado.rol,
        });
        setModal({ type: 'edit', empleado });
    };

    const guardarCambios = async (data: EmpleadoFormData) => {
        if (modal?.type !== 'edit') return;

        try {
            const response = await empleadoService.actualizarEmpleado(modal.empleado.empleadoId, {
                identificacion: modal.empleado.identificacion,
                nombres: modal.empleado.nombres,
                apellidos: modal.empleado.apellidos,
                telefono: data.telefono,
                correo: data.correo,
                direccion: data.direccion,
                cargo: data.cargo,
                rol: modal.empleado.estadoCuenta ? data.rol : modal.empleado.rol,
            });
            setEmpleados((actuales) =>
                actuales.map((empleado) =>
                    empleado.empleadoId === response.empleadoId ? response : empleado,
                ),
            );
            toast.success(response.mensaje || 'Empleado actualizado correctamente.');
            setModal(null);
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo actualizar el empleado.'));
        }
    };

    const desactivarEmpleado = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (modal?.type !== 'deactivate') return;
        if (!motivo.trim()) return toast.error('Escribe el motivo.');
        
        setIsDeactivating(true);
        try {
            const response = await empleadoService.desactivarEmpleado(modal.empleado.empleadoId, motivo.trim());
            setEmpleados((actuales) =>
                actuales.map((empleado) =>
                    empleado.empleadoId === modal.empleado.empleadoId
                        ? { ...empleado, estadoCuenta: false }
                        : empleado,
                ),
            );
            toast.success(response.mensaje || 'Cuenta desactivada correctamente.');
            setModal(null);
            setMotivo('');
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo desactivar la cuenta.'));
        } finally {
            setIsDeactivating(false);
        }
    };

    const empleadosFiltrados = filtroEmpleado
        ? empleados.filter((empleado) =>
            normalizarTexto(`${empleado.nombres} ${empleado.apellidos} ${empleado.identificacion}`)
                .includes(normalizarTexto(filtroEmpleado)),
        )
        : empleados;

    const cerrarModal = () => {
        setModal(null);
        setMotivo('');
    };

    return (
        <>
            <DataTableCard
                title="Empleados registrados"
                description="Consulta y administra las cuentas de empleado."
                minWidthClass="min-w-[680px]"
                toolbar={
                    <SearchBar
                        value={busquedaEmpleado}
                        onChange={(valor) => {
                            setBusquedaEmpleado(valor);
                            if (!valor.trim()) setFiltroEmpleado('');
                        }}
                        onSearch={setFiltroEmpleado}
                        label="Buscar empleado por nombre o identificación"
                        placeholder="Buscar por nombre o identificación"
                    />
                }
                columns={[
                    { label: 'Nombre y apellido' },
                    { label: 'Identificación' },
                    { label: 'Rol' },
                    { label: 'Estado de cuenta' },
                    { label: 'Opciones', align: 'right' },
                ]}
            >
                {isLoading ? (
                    <TableStateRow colSpan={5} state="loading" message="Cargando empleados..." />
                ) : loadError ? (
                    <TableStateRow
                        colSpan={5}
                        state="error"
                        message="No se pudo cargar la lista de empleados."
                        onRetry={() => setReloadCount((c) => c + 1)}
                    />
                ) : empleadosFiltrados.length === 0 ? (
                    <TableStateRow
                        colSpan={5}
                        state="empty"
                        message={filtroEmpleado ? 'No se encontraron empleados con esa búsqueda.' : 'No hay empleados registrados.'}
                    />
                ) : (
                    empleadosFiltrados.map((empleado) => (
                        <tr key={empleado.empleadoId} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-dark">{empleado.nombres} {empleado.apellidos}</td>
                            <td className="px-6 py-4 text-gray-600">{empleado.identificacion}</td>
                            <td className="px-6 py-4 text-gray-600">{formatearRol(empleado.rol)}</td>
                            <td className="px-6 py-4">
                                <StatusBadge
                                    active={empleado.estadoCuenta}
                                    activeLabel="Activo"
                                    inactiveLabel="Inactivo"
                                />
                            </td>
                            <td className="px-6 py-4">
                                <TableActionButtons
                                    entityLabel={`${empleado.nombres} ${empleado.apellidos}`}
                                    onView={() => void abrirVista(empleado)}
                                    viewTitle="Ver empleado"
                                    onEdit={() => abrirEdicion(empleado)}
                                    editTitle="Editar empleado"
                                    onDeactivate={() => {
                                        setMotivo('');
                                        setModal({ type: 'deactivate', empleado });
                                    }}
                                    deactivateDisabled={!empleado.estadoCuenta}
                                    deactivateTitle={empleado.estadoCuenta ? 'Desactivar empleado' : 'Cuenta inactiva'}
                                />
                            </td>
                        </tr>
                    ))
                )}
            </DataTableCard>

            {modal?.type === 'view' && (
                <Modal
                    title="Datos del empleado"
                    description="Consulta la información y el estado de la cuenta."
                    onClose={cerrarModal}
                >
                    <div className="space-y-5 px-6 py-5">
                        <DetailSection
                            title="Datos personales"
                            items={[
                                { label: 'Nombre', value: modal.empleado.nombres || 'No disponible' },
                                { label: 'Apellido', value: modal.empleado.apellidos || 'No disponible' },
                                { label: 'Identificación', value: modal.empleado.identificacion || 'No disponible' },
                                { label: 'Cargo', value: modal.empleado.cargo || 'No disponible' },
                            ]}
                        />
                        <DetailSection
                            title="Contacto y permisos"
                            items={[
                                { label: 'Teléfono', value: modal.empleado.telefono || 'No disponible' },
                                { label: 'Correo electrónico', value: modal.empleado.correo || 'No disponible' },
                                { label: 'Dirección', value: modal.empleado.direccion || 'No disponible' },
                                { label: 'Rol', value: formatearRol(modal.empleado.rol) },
                            ]}
                        />
                        <DetailSection
                            title="Cuenta"
                            items={[
                                { label: 'Cuenta bloqueada', value: modal.empleado.bloqueado ? 'Sí' : 'No' },
                                {
                                    label: 'Fecha de registro',
                                    value: formatearFecha(modal.empleado.fechaCreacion),
                                },
                                {
                                    label: 'Estado',
                                    value: <StatusBadge active={modal.empleado.estadoCuenta} inactiveTone="slate" />,
                                },
                            ]}
                        />
                    </div>
                </Modal>
            )}

            {modal?.type === 'edit' && (
                <Modal title="Editar empleado" onClose={cerrarModal}>
                    <form onSubmit={handleSubmit(guardarCambios)} className="space-y-4 px-6 py-5">
                        {!modal.empleado.estadoCuenta && (
                            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                La cuenta está inactiva. Solo puedes actualizar el correo electrónico.
                            </p>
                        )}
                        {seccionesCampos.map(({ title, fields }) => (
                            <section key={title}>
                                <h4 className="mb-3 text-sm font-semibold text-dark">{title}</h4>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {fields.map(({ name, label, type }) => {
                                        const camposBloqueados = name === 'identificacion' || name === 'nombres' || name === 'apellidos';
                                        const cuentaInactiva = !modal.empleado.estadoCuenta;
                                        const readOnly = camposBloqueados || (cuentaInactiva && name !== 'correo');
                                        return (
                                            <FormField
                                                key={name}
                                                label={label}
                                                htmlFor={`editar-empleado-${name}`}
                                                error={errors[name]?.message}
                                            >
                                                <Input
                                                    id={`editar-empleado-${name}`}
                                                    type={type}
                                                    readOnly={readOnly}
                                                    {...(name === 'telefono' ? {
                                                        inputMode: 'numeric',
                                                        pattern: '[0-9]*',
                                                        maxLength: 10,
                                                    } : name === 'cargo' ? {
                                                        maxLength: 50,
                                                    } : name === 'direccion' ? {
                                                        maxLength: 200,
                                                    } : {})}
                                                    hasError={Boolean(errors[name])}
                                                    {...register(name, name === 'telefono' ? {
                                                        onChange: (event) => {
                                                            event.target.value = soloDigitos(event.target.value, 10);
                                                        },
                                                    } : name === 'direccion' ? {
                                                        onChange: (event) => {
                                                            event.target.value = sanitizarDireccion(event.target.value);
                                                        },
                                                    } : name === 'cargo' ? {
                                                        onChange: (event) => {
                                                            event.target.value = soloLetras(event.target.value);
                                                        },
                                                    } : {})}
                                                />
                                            </FormField>
                                        );
                                    })}
                                    {title === 'Contacto y permisos' && (
                                        <FormField label="Rol" htmlFor="editar-empleado-rol" error={errors.rol?.message}>
                                            {modal.empleado.estadoCuenta ? (
                                                <Select id="editar-empleado-rol" {...register('rol')}>
                                                    <option value="ADMINISTRADOR">Administrador</option>
                                                    <option value="ADMINISTRATIVO">Administrativo</option>
                                                    <option value="TECNICO">Técnico</option>
                                                </Select>
                                            ) : (
                                                <>
                                                    <input type="hidden" {...register('rol')} />
                                                    <Input
                                                        id="editar-empleado-rol"
                                                        type="text"
                                                        value={formatearRol(modal.empleado.rol)}
                                                        readOnly
                                                    />
                                                </>
                                            )}
                                        </FormField>
                                    )}
                                </div>
                            </section>
                        ))}
                        <div className="mt-6 flex justify-end gap-3">
                            <Button variant="secondary" size="sm" onClick={cerrarModal}>Cancelar</Button>
                            <Button type="submit" size="sm" disabled={isSubmitting}>Guardar</Button>
                        </div>
                    </form>
                </Modal>
            )}

            {modal?.type === 'deactivate' && (
                <DeactivateModal
                    targetName={`${modal.empleado.nombres} ${modal.empleado.apellidos}`}
                    motivo={motivo}
                    onMotivoChange={setMotivo}
                    onSubmit={desactivarEmpleado}
                    onClose={cerrarModal}
                    isSubmitting={isDeactivating}
                    fieldId="motivo-desactivacion-empleado"
                    confirmLabel="Desactivar"
                />
            )}
        </>
    );
}
import { useEffect, useState, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
    DataTableCard,
    DeactivateModal,
    DetailSection,
    TableActionButtons,
    TableStateRow,
} from "@/components/data";
import { FormField } from "@/components/form";
import { Button, Input, Modal, SearchBar, StatusBadge } from "@/components/ui";
import { formatearFecha, formatearRol, getErrorMessage, sanitizarDireccion, soloDigitos } from "@/lib";
import { clienteService } from "../api/customer.service";
import { clienteSchema, type ClienteFormData } from "../schema/customer.schema";
import type { ClienteResponse } from "../types";

interface ClienteTableProps {
    refreshKey?: number;
}

type ModalState =
    | { type: "view"; cliente: ClienteResponse }
    | { type: "edit"; cliente: ClienteResponse }
    | { type: "deactivate"; cliente: ClienteResponse }
    | null;

const camposEditables = [
    { name: "identificacion", label: "Identificación", type: "text" },
    { name: "nombres", label: "Nombres", type: "text" },
    { name: "apellidos", label: "Apellidos", type: "text" },
    { name: "telefono", label: "Teléfono", type: "tel" },
    { name: "correo", label: "Correo electrónico", type: "email" },
    { name: "direccion", label: "Dirección", type: "text" },
] as const;

const camposPersonales = camposEditables.filter(({ name }) =>
    name === "identificacion" || name === "nombres" || name === "apellidos",
);
const camposContacto = camposEditables.filter(({ name }) =>
    name === "telefono" || name === "correo" || name === "direccion",
);
const seccionesCampos = [
    { title: "Datos personales", fields: camposPersonales },
    { title: "Contacto", fields: camposContacto },
];

export default function ClienteTable({ refreshKey = 0 }: ClienteTableProps) {
    const [clientes, setClientes] = useState<ClienteResponse[]>([]);
    const [reloadCount, setReloadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [searchInput, setSearchInput] = useState("");
    const [buscar, setBuscar] = useState("");
    const [modal, setModal] = useState<ModalState>(null);
    const [motivo, setMotivo] = useState("");
    const [isDeactivating, setIsDeactivating] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ClienteFormData>({
        resolver: zodResolver(clienteSchema),
    });

    useEffect(() => {
        let isCurrent = true;

        const cargarClientes = async () => {
            setIsLoading(true);
            setLoadError(false);
            try {
                const data = await clienteService.listarClientes(buscar);
                if (isCurrent) setClientes(data);
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, "No se pudieron cargar los clientes."));
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        void cargarClientes();
        return () => {
            isCurrent = false;
        };
    }, [buscar, refreshKey, reloadCount]);

    const abrirVista = async (cliente: ClienteResponse) => {
        try {
            const detalle = await clienteService.obtenerClientePorId(cliente.clienteId);
            setModal({ type: "view", cliente: detalle });
        } catch (error) {
            toast.error(getErrorMessage(error, "No se pudieron cargar los datos del cliente."));
        }
    };

    const abrirEdicion = (cliente: ClienteResponse) => {
        if (!cliente.estadoCuenta) return;

        reset({
            identificacion: cliente.identificacion,
            nombres: cliente.nombres,
            apellidos: cliente.apellidos,
            telefono: cliente.telefono,
            correo: cliente.correo,
            direccion: cliente.direccion,
        });
        setModal({ type: "edit", cliente });
    };

    const guardarCambios = async (data: ClienteFormData) => {
        if (modal?.type !== "edit") return;
        if (!modal.cliente.estadoCuenta) {
            toast.error("No se puede editar una cuenta inactiva.");
            return;
        }

        try {
            const response = await clienteService.actualizarCliente(modal.cliente.clienteId, data);
            setClientes((actuales) =>
                actuales.flatMap((cliente) => {
                    if (cliente.clienteId !== response.clienteId) return [cliente];

                    const filtro = buscar.toLowerCase();
                    const coincide =
                        !buscar ||
                        response.identificacion.includes(buscar) ||
                        response.nombres.toLowerCase().includes(filtro) ||
                        response.apellidos.toLowerCase().includes(filtro);

                    return coincide ? [response] : [];
                }),
            );
            toast.success(response.mensaje || "Cliente actualizado correctamente.");
            setModal(null);
        } catch (error) {
            toast.error(getErrorMessage(error, "No se pudo actualizar el cliente."));
        }
    };

    const desactivarCliente = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (modal?.type !== "deactivate") return;
        if (!motivo.trim()) {
            toast.error("Escribe el motivo para desactivar la cuenta.");
            return;
        }

        setIsDeactivating(true);
        try {
            const response = await clienteService.desactivarCliente(
                modal.cliente.clienteId,
                motivo.trim(),
            );
            toast.success(response.mensaje || "Cuenta desactivada correctamente.");
            setClientes((actuales) =>
                actuales.map((cliente) =>
                    cliente.clienteId === modal.cliente.clienteId
                        ? { ...cliente, estadoCuenta: false, motivo: motivo.trim() }
                        : cliente,
                ),
            );
            setModal(null);
            setMotivo("");
        } catch (error) {
            toast.error(getErrorMessage(error, "No se pudo desactivar el cliente."));
        } finally {
            setIsDeactivating(false);
        }
    };

    const cerrarModal = () => {
        setModal(null);
        setMotivo("");
    };

    return (
        <>
            <DataTableCard
                title="Clientes registrados"
                description="Consulta y administra las cuentas de cliente."
                toolbar={
                    <SearchBar
                        value={searchInput}
                        onChange={(valor) => {
                            setSearchInput(valor);
                            if (!valor.trim()) setBuscar("");
                        }}
                        onSearch={setBuscar}
                        label="Buscar por nombre o identificación"
                        placeholder="Buscar por nombre o identificación"
                    />
                }
                columns={[
                    { label: "Nombre y apellido" },
                    { label: "Usuario" },
                    { label: "Rol" },
                    { label: "Estado de cuenta" },
                    { label: "Opciones", align: "right" },
                ]}
            >
                {isLoading ? (
                    <TableStateRow colSpan={5} state="loading" message="Cargando clientes..." />
                ) : loadError ? (
                    <TableStateRow
                        colSpan={5}
                        state="error"
                        message="No se pudo cargar la lista de clientes."
                        onRetry={() => setReloadCount((c) => c + 1)}
                    />
                ) : clientes.length === 0 ? (
                    <TableStateRow colSpan={5} state="empty" message="No se encontraron clientes." />
                ) : (
                    clientes.map((cliente) => (
                        <tr key={cliente.clienteId} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-dark">
                                {cliente.nombres} {cliente.apellidos}
                            </td>
                            <td className="px-6 py-4 text-gray-600">{cliente.nombreUsuario}</td>
                            <td className="px-6 py-4 text-gray-600">Cliente</td>
                            <td className="px-6 py-4">
                                <StatusBadge active={cliente.estadoCuenta} />
                            </td>
                            <td className="px-6 py-4">
                                <TableActionButtons
                                    entityLabel={`${cliente.nombres} ${cliente.apellidos}`}
                                    onView={() => void abrirVista(cliente)}
                                    viewTitle="Ver cliente"
                                    onEdit={() => abrirEdicion(cliente)}
                                    showEdit={cliente.estadoCuenta}
                                    editTitle="Editar cliente"
                                    onDeactivate={() => {
                                        setMotivo("");
                                        setModal({ type: "deactivate", cliente });
                                    }}
                                    deactivateDisabled={!cliente.estadoCuenta}
                                    deactivateTitle={cliente.estadoCuenta ? "Desactivar cliente" : "Cuenta inactiva"}
                                />
                            </td>
                        </tr>
                    ))
                )}
            </DataTableCard>

            {modal?.type === "view" && (
                <Modal
                    title="Datos del cliente"
                    description="Consulta la información y el estado de la cuenta."
                    onClose={cerrarModal}
                >
                    {!modal.cliente.estadoCuenta ? (
                        <div className="px-6 py-5">
                            <DetailSection
                                title="Cuenta inactiva"
                                items={[
                                    { label: "Nombre", value: modal.cliente.nombres || "No disponible" },
                                    { label: "Apellido", value: modal.cliente.apellidos || "No disponible" },
                                    { label: "Usuario", value: modal.cliente.nombreUsuario || "No disponible" },
                                    { label: "Motivo", value: modal.cliente.motivo || "No disponible" },
                                ]}
                            />
                        </div>
                    ) : (
                        <div className="space-y-5 px-6 py-5">
                            <DetailSection
                                title="Datos personales"
                                items={[
                                    { label: "Nombre", value: modal.cliente.nombres || "No disponible" },
                                    { label: "Apellido", value: modal.cliente.apellidos || "No disponible" },
                                    { label: "Identificación", value: modal.cliente.identificacion || "No disponible" },
                                ]}
                            />
                            <DetailSection
                                title="Contacto"
                                items={[
                                    { label: "Teléfono", value: modal.cliente.telefono || "No disponible" },
                                    { label: "Correo electrónico", value: modal.cliente.correo || "No disponible" },
                                    { label: "Dirección", value: modal.cliente.direccion || "No disponible" },
                                ]}
                            />
                            <DetailSection
                                title="Cuenta"
                                items={[
                                    { label: "Usuario", value: modal.cliente.nombreUsuario || "No disponible" },
                                    { label: "Rol", value: formatearRol(modal.cliente.rol, "No disponible") },
                                    { label: "Cuenta bloqueada", value: modal.cliente.bloqueado ? "Sí" : "No" },
                                    {
                                        label: "Fecha de registro",
                                        value: formatearFecha(modal.cliente.fechaCreacion),
                                    },
                                    {
                                        label: "Estado",
                                        value: <StatusBadge active={modal.cliente.estadoCuenta} inactiveTone="slate" />,
                                    },
                                ]}
                            />
                        </div>
                    )}
                </Modal>
            )}

            {modal?.type === "edit" && (
                <Modal title="Editar cliente" onClose={cerrarModal}>
                    <form onSubmit={handleSubmit(guardarCambios)} noValidate className="px-6 py-5">
                        {seccionesCampos.map(({ title, fields }) => (
                            <section className="mb-5" key={title}>
                                <h4 className="mb-3 text-sm font-semibold text-dark">{title}</h4>
                                <div className="grid gap-x-5 sm:grid-cols-2">
                                    {fields.map(({ name, label, type }) => {
                                        const bloqueado = name === "identificacion" || name === "nombres" || name === "apellidos";
                                        return (
                                            <FormField
                                                key={name}
                                                label={label}
                                                htmlFor={`editar-cliente-${name}`}
                                                error={errors[name]?.message}
                                                className="mb-4"
                                            >
                                                <Input
                                                    id={`editar-cliente-${name}`}
                                                    type={type}
                                                    readOnly={bloqueado}
                                                    {...(name === "telefono" ? {
                                                        inputMode: "numeric",
                                                        pattern: "[0-9]*",
                                                        maxLength: 10,
                                                    } : name === "direccion" ? {
                                                        maxLength: 200,
                                                    } : {})}
                                                    hasError={Boolean(errors[name])}
                                                    {...register(name, name === "telefono" ? {
                                                        onChange: (event) => {
                                                            event.target.value = soloDigitos(event.target.value, 10);
                                                        },
                                                    } : name === "direccion" ? {
                                                        onChange: (event) => {
                                                            event.target.value = sanitizarDireccion(event.target.value);
                                                        },
                                                    } : {})}
                                                />
                                            </FormField>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                        <div className="mt-3 flex justify-end gap-3">
                            <Button variant="secondary" size="sm" onClick={cerrarModal}>
                                Cancelar
                            </Button>
                            <Button type="submit" size="sm" disabled={isSubmitting}>
                                {isSubmitting ? "Guardando..." : "Guardar cambios"}
                            </Button>
                        </div>
                    </form>
                </Modal>
            )}

            {modal?.type === "deactivate" && (
                <DeactivateModal
                    targetName={`${modal.cliente.nombres} ${modal.cliente.apellidos}`}
                    motivo={motivo}
                    onMotivoChange={setMotivo}
                    onSubmit={desactivarCliente}
                    onClose={cerrarModal}
                    isSubmitting={isDeactivating}
                    fieldId="motivo-desactivacion-cliente"
                />
            )}
        </>
    );
}
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { LuSearch, LuTicketCheck } from "react-icons/lu";
import { toast } from "react-toastify";

import ModalShell from "@/components/ui/ModalShell";
import { chatbotService } from "@/features/chatbot/api/chatbot.service";
import type {
    ConvertTicketToOrderRequest,
    PreRegistrationTicket,
} from "@/features/chatbot/types/chatbot.types";
import { empleadoService } from "@/features/employee/api/employee.service";
import type { TecnicoDisponible } from "@/features/employee/types";
import { getErrorMessage } from "@/utils/error.utils";
import {
    ticketOrderSchema,
    type TicketOrderFormData,
} from "../schema/ticketOrder.schema";

interface TicketOrderCreateModalProps {
    onClose: () => void;
    onCreated: () => void;
}

interface TipoEquipoOption {
    id: number;
    nombre: string;
}

const TIPOS_EQUIPO: TipoEquipoOption[] = [
    { id: 1, nombre: "Computadora de escritorio" },
    { id: 2, nombre: "Laptop" },
    { id: 3, nombre: "Teléfono" },
    { id: 4, nombre: "Tablet" },
    { id: 5, nombre: "Impresora" },
    { id: 6, nombre: "Cámara" },
    { id: 7, nombre: "DVR / NVR" },
    { id: 8, nombre: "Monitor" },
    { id: 9, nombre: "Parlantes" },
    { id: 10, nombre: "Otro" },
];

const inputClassName =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-main focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

function getTodayLocalDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function resolveTipoEquipoId(tipoEquipo: string): number | "" {
    const normalized = tipoEquipo
        .toLowerCase()
        .replaceAll("_", " ")
        .replaceAll("-", " ")
        .replace(/\s+/g, " ")
        .trim();

    if (normalized === "pc" || normalized === "computadora de escritorio") {
        return 1;
    }

    const option = TIPOS_EQUIPO.find(
        (tipo) =>
            tipo.nombre.toLowerCase() === normalized ||
            (tipo.nombre === "Cámara" && normalized === "camara") ||
            (tipo.nombre === "DVR / NVR" &&
                (normalized === "dvr nvr" || normalized === "dvr_nvr")),
    );

    return option?.id ?? "";
}

export default function TicketOrderCreateModal({
    onClose,
    onCreated,
}: TicketOrderCreateModalProps) {
    const [codigoTicket, setCodigoTicket] = useState("");
    const [ticket, setTicket] = useState<PreRegistrationTicket | null>(null);
    const [tecnicos, setTecnicos] = useState<TecnicoDisponible[]>([]);
    const [tecnicosCargando, setTecnicosCargando] = useState(true);
    const [buscandoTicket, setBuscandoTicket] = useState(false);
    const [creandoOrden, setCreandoOrden] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [numeroSerie, setNumeroSerie] = useState("");
    const [color, setColor] = useState("");
    const [estadoFisicoInicial, setEstadoFisicoInicial] = useState("");
    const [fotografiaInicial, setFotografiaInicial] = useState("");
    const [nombreFotografia, setNombreFotografia] = useState("");
    const [tipoEquipoId, setTipoEquipoId] = useState<number | "">("");
    const [tecnicoId, setTecnicoId] = useState<number | "">("");
    const [fechaEstimadaEntrega, setFechaEstimadaEntrega] = useState("");
    const [observaciones, setObservaciones] = useState("");

    useEffect(() => {
        let isCurrent = true;

        const cargarTecnicos = async () => {
            try {
                const data = await empleadoService.listarTecnicos();
                if (isCurrent) setTecnicos(data);
            } catch (loadError) {
                if (isCurrent) {
                    setError(
                        getErrorMessage(
                            loadError,
                            "No se pudieron cargar los técnicos.",
                        ),
                    );
                }
            } finally {
                if (isCurrent) setTecnicosCargando(false);
            }
        };

        void cargarTecnicos();
        return () => {
            isCurrent = false;
        };
    }, []);

    const buscarTicket = async (event: FormEvent) => {
        event.preventDefault();
        const code = codigoTicket.trim();

        if (!code) {
            setError("Ingresa el código del ticket.");
            return;
        }

        setBuscandoTicket(true);
        setError(null);
        setTicket(null);

        try {
            const foundTicket =
                await chatbotService.buscarTicketPorCodigo(code);
            setTicket(foundTicket);
            setTipoEquipoId(resolveTipoEquipoId(foundTicket.tipoEquipo));
        } catch (searchError) {
            setError(
                getErrorMessage(
                    searchError,
                    "No se pudo encontrar el ticket.",
                ),
            );
        } finally {
            setBuscandoTicket(false);
        }
    };

    const procesarFotografia = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setFotografiaInicial("");
        setNombreFotografia("");

        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setError("La fotografía debe estar en formato JPG o PNG.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setFotografiaInicial(reader.result);
                setNombreFotografia(file.name);
                setError(null);
            } else {
                setError("No se pudo leer la fotografía.");
            }
        };
        reader.onerror = () => setError("No se pudo leer la fotografía.");
        reader.readAsDataURL(file);
    };

    const crearOrden = async (event: FormEvent) => {
        event.preventDefault();

        if (!ticket) {
            setError("Busca primero el ticket del chatbot.");
            return;
        }

        if (ticket.estado !== "SOLICITUD_RECIBIDA") {
            setError("Este ticket ya fue convertido o cancelado.");
            return;
        }

        const formData: TicketOrderFormData = {
            numeroSerie,
            color,
            estadoFisicoInicial,
            fotografiaInicial,
            tipoEquipoId: tipoEquipoId || 0,
            tecnicoId: tecnicoId || 0,
            fechaEstimadaEntrega: fechaEstimadaEntrega || undefined,
            observaciones: observaciones || undefined,
        };
        const validation = ticketOrderSchema.safeParse(formData);

        if (!validation.success) {
            setError(
                validation.error.issues[0]?.message ??
                    "Revisa los datos ingresados.",
            );
            return;
        }

        const request: ConvertTicketToOrderRequest = {
            ...validation.data,
            observaciones: validation.data.observaciones || undefined,
        };

        setCreandoOrden(true);
        setError(null);

        try {
            const orden = await chatbotService.convertirTicketAOrden(
                ticket.codigoTicket,
                request,
            );
            toast.success(`Orden ${orden.codigo} creada correctamente.`);
            onCreated();
        } catch (createError) {
            setError(
                getErrorMessage(
                    createError,
                    "No se pudo crear la orden desde el ticket.",
                ),
            );
        } finally {
            setCreandoOrden(false);
        }
    };

    return (
        <ModalShell
            title="Registrar orden desde ticket"
            subtitle="Ingresa el código generado por el chatbot y completa los datos físicos del equipo."
            onClose={onClose}
            maxWidthClass="max-w-4xl"
        >
            <form onSubmit={buscarTicket} className="mb-6 flex gap-3">
                <label htmlFor="ticket-codigo" className="sr-only">
                    Código del ticket
                </label>
                <input
                    id="ticket-codigo"
                    value={codigoTicket}
                    onChange={(event) => setCodigoTicket(event.target.value)}
                    placeholder="Ejemplo: TCK-2026-0001"
                    disabled={buscandoTicket || creandoOrden}
                    className={inputClassName}
                />
                <button
                    type="submit"
                    disabled={buscandoTicket || creandoOrden}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LuSearch className="h-4 w-4" />
                    {buscandoTicket ? "Buscando..." : "Buscar ticket"}
                </button>
            </form>

            {error && (
                <p role="alert" className="mb-5 rounded-md bg-red-50 px-4 py-3 text-main text-red-700">
                    {error}
                </p>
            )}

            {ticket && (
                <form onSubmit={crearOrden} noValidate>
                    <section className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <div className="flex items-start gap-3">
                            <LuTicketCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                            <div className="grid w-full gap-2 text-main sm:grid-cols-2">
                                <p>
                                    <span className="font-semibold text-dark">Ticket:</span>{" "}
                                    {ticket.codigoTicket}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">Estado:</span>{" "}
                                    {ticket.estado === "SOLICITUD_RECIBIDA"
                                        ? "Disponible"
                                        : ticket.estado}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">Cliente:</span>{" "}
                                    {ticket.nombreCliente}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">Identificación:</span>{" "}
                                    {ticket.identificacionCliente}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">Equipo:</span>{" "}
                                    {ticket.tipoEquipo} - {ticket.marca} {ticket.modelo}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">Falla:</span>{" "}
                                    {ticket.fallaReportada}
                                </p>
                            </div>
                        </div>
                    </section>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="ticket-numero-serie" className="mb-1 block text-label text-dark">
                                Número de serie
                            </label>
                            <input
                                id="ticket-numero-serie"
                                value={numeroSerie}
                                onChange={(event) => setNumeroSerie(event.target.value)}
                                maxLength={30}
                                disabled={creandoOrden}
                                className={inputClassName}
                            />
                        </div>

                        <div>
                            <label htmlFor="ticket-color" className="mb-1 block text-label text-dark">
                                Color
                            </label>
                            <input
                                id="ticket-color"
                                value={color}
                                onChange={(event) =>
                                    setColor(
                                        event.target.value.replace(
                                            /[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g,
                                            "",
                                        ),
                                    )
                                }
                                disabled={creandoOrden}
                                className={inputClassName}
                            />
                        </div>

                        <div>
                            <label htmlFor="ticket-tipo" className="mb-1 block text-label text-dark">
                                Tipo de equipo
                            </label>
                            <select
                                id="ticket-tipo"
                                value={tipoEquipoId}
                                onChange={(event) =>
                                    setTipoEquipoId(
                                        event.target.value
                                            ? Number(event.target.value)
                                            : "",
                                    )
                                }
                                disabled={creandoOrden}
                                className={inputClassName}
                            >
                                <option value="">Selecciona un tipo</option>
                                {TIPOS_EQUIPO.map((tipo) => (
                                    <option key={tipo.id} value={tipo.id}>
                                        {tipo.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="ticket-tecnico" className="mb-1 block text-label text-dark">
                                Técnico responsable
                            </label>
                            <select
                                id="ticket-tecnico"
                                value={tecnicoId}
                                onChange={(event) =>
                                    setTecnicoId(
                                        event.target.value
                                            ? Number(event.target.value)
                                            : "",
                                    )
                                }
                                disabled={tecnicosCargando || creandoOrden}
                                className={inputClassName}
                            >
                                <option value="">
                                    {tecnicosCargando
                                        ? "Cargando técnicos..."
                                        : "Selecciona un técnico"}
                                </option>
                                {tecnicos.map((tecnico) => (
                                    <option key={tecnico.empleadoId} value={tecnico.empleadoId}>
                                        {tecnico.nombres} {tecnico.apellidos}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="ticket-estado-fisico" className="mb-1 block text-label text-dark">
                                Estado físico inicial
                            </label>
                            <textarea
                                id="ticket-estado-fisico"
                                value={estadoFisicoInicial}
                                onChange={(event) =>
                                    setEstadoFisicoInicial(
                                        event.target.value.replace(
                                            /[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g,
                                            "",
                                        ),
                                    )
                                }
                                disabled={creandoOrden}
                                rows={3}
                                className={inputClassName}
                            />
                        </div>

                        <div>
                            <label htmlFor="ticket-fotografia" className="mb-1 block text-label text-dark">
                                Fotografía inicial
                            </label>
                            <input
                                id="ticket-fotografia"
                                type="file"
                                accept="image/jpeg,image/png"
                                onChange={procesarFotografia}
                                disabled={creandoOrden}
                                className={inputClassName}
                            />
                            {nombreFotografia && (
                                <span className="mt-1 block text-footer text-gray-500">
                                    {nombreFotografia}
                                </span>
                            )}
                        </div>

                        <div>
                            <label htmlFor="ticket-fecha" className="mb-1 block text-label text-dark">
                                Fecha estimada de entrega
                            </label>
                            <input
                                id="ticket-fecha"
                                type="date"
                                min={getTodayLocalDate()}
                                value={fechaEstimadaEntrega}
                                onChange={(event) =>
                                    setFechaEstimadaEntrega(event.target.value)
                                }
                                disabled={creandoOrden}
                                className={inputClassName}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="ticket-observaciones" className="mb-1 block text-label text-dark">
                                Observaciones
                            </label>
                            <textarea
                                id="ticket-observaciones"
                                value={observaciones}
                                onChange={(event) =>
                                    setObservaciones(
                                        event.target.value.replace(
                                            /[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;:-]/g,
                                            "",
                                        ),
                                    )
                                }
                                disabled={creandoOrden}
                                rows={2}
                                className={inputClassName}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={creandoOrden}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-main font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={
                                creandoOrden ||
                                ticket.estado !== "SOLICITUD_RECIBIDA"
                            }
                            className="rounded-lg bg-primary px-4 py-2.5 text-main font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {creandoOrden ? "Creando orden..." : "Crear orden"}
                        </button>
                    </div>
                </form>
            )}
        </ModalShell>
    );
}

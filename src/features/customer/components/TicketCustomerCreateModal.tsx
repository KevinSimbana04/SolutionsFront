import { useState, type FormEvent } from "react";
import { LuSearch, LuTicketCheck, LuUserCheck } from "react-icons/lu";

import ModalShell from "@/components/ui/ModalShell";
import { chatbotService } from "@/features/chatbot/api/chatbot.service";
import type { PreRegistrationTicket } from "@/features/chatbot/types/chatbot.types";
import { clienteService } from "../api/customer.service";
import type { ClienteResponse } from "../types";
import { getErrorMessage } from "@/utils/error.utils";

export interface TicketCustomerData {
    identificacion: string;
    nombres: string;
    apellidos: string;
    telefono: string;
    correo: string;
}

interface TicketCustomerCreateModalProps {
    onClose: () => void;
    onLoadCustomer: (data: TicketCustomerData) => void;
}

function splitFullName(fullName: string): {
    nombres: string;
    apellidos: string;
} {
    const words = fullName.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return { nombres: "", apellidos: "" };
    }

    if (words.length === 1) {
        return { nombres: words[0], apellidos: "" };
    }

    if (words.length === 2) {
        return { nombres: words[0], apellidos: words[1] };
    }

    if (words.length === 3) {
        return {
            nombres: words.slice(0, 2).join(" "),
            apellidos: words[2],
        };
    }

    const middle = Math.ceil(words.length / 2);
    return {
        nombres: words.slice(0, middle).join(" "),
        apellidos: words.slice(middle).join(" "),
    };
}

export default function TicketCustomerCreateModal({
    onClose,
    onLoadCustomer,
}: TicketCustomerCreateModalProps) {
    const [codigoTicket, setCodigoTicket] = useState("");
    const [ticket, setTicket] = useState<PreRegistrationTicket | null>(null);
    const [clienteExistente, setClienteExistente] =
        useState<ClienteResponse | null>(null);
    const [buscando, setBuscando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const buscarTicket = async (event: FormEvent) => {
        event.preventDefault();
        const code = codigoTicket.trim();

        if (!code) {
            setError("Ingresa el código del ticket.");
            return;
        }

        setBuscando(true);
        setError(null);
        setTicket(null);
        setClienteExistente(null);

        try {
            const foundTicket =
                await chatbotService.buscarTicketPorCodigo(code);
            setTicket(foundTicket);

            const clientes = await clienteService.listarClientes(
                foundTicket.identificacionCliente,
            );
            const existingCustomer = clientes.find(
                (cliente) =>
                    cliente.identificacion ===
                    foundTicket.identificacionCliente,
            );

            setClienteExistente(existingCustomer ?? null);
        } catch (searchError) {
            setError(
                getErrorMessage(
                    searchError,
                    "No se pudo verificar el ticket.",
                ),
            );
        } finally {
            setBuscando(false);
        }
    };

    const cargarDatos = () => {
        if (!ticket || clienteExistente) return;

        const { nombres, apellidos } = splitFullName(
            ticket.nombreCliente,
        );

        onLoadCustomer({
            identificacion: ticket.identificacionCliente,
            nombres,
            apellidos,
            telefono: ticket.telefonoCliente,
            correo: ticket.correoCliente,
        });
        onClose();
    };

    return (
        <ModalShell
            title="Registrar cliente desde ticket"
            subtitle="Ingresa el ticket del chatbot para verificar si el cliente ya existe."
            onClose={onClose}
            maxWidthClass="max-w-3xl"
        >
            <form onSubmit={buscarTicket} className="flex gap-3">
                <label htmlFor="cliente-ticket-codigo" className="sr-only">
                    Código del ticket
                </label>
                <input
                    id="cliente-ticket-codigo"
                    value={codigoTicket}
                    onChange={(event) => setCodigoTicket(event.target.value)}
                    placeholder="Ejemplo: TCK-2026-0001"
                    disabled={buscando}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-main focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                    type="submit"
                    disabled={buscando}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-main font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LuSearch className="h-4 w-4" />
                    {buscando ? "Verificando..." : "Buscar ticket"}
                </button>
            </form>

            {error && (
                <p
                    role="alert"
                    className="mt-5 rounded-md bg-red-50 px-4 py-3 text-main text-red-700"
                >
                    {error}
                </p>
            )}

            {ticket && (
                <section className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
                    <div className="flex items-start gap-3">
                        <LuTicketCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                        <div className="w-full">
                            <h3 className="text-h3 text-dark">
                                Datos del ticket {ticket.codigoTicket}
                            </h3>
                            <div className="mt-3 grid gap-2 text-main sm:grid-cols-2">
                                <p>
                                    <span className="font-semibold text-dark">
                                        Nombre:
                                    </span>{" "}
                                    {ticket.nombreCliente}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">
                                        Identificación:
                                    </span>{" "}
                                    {ticket.identificacionCliente}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">
                                        Teléfono:
                                    </span>{" "}
                                    {ticket.telefonoCliente}
                                </p>
                                <p>
                                    <span className="font-semibold text-dark">
                                        Correo:
                                    </span>{" "}
                                    {ticket.correoCliente}
                                </p>
                            </div>

                            {clienteExistente ? (
                                <div
                                    role="status"
                                    className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-main text-amber-800"
                                >
                                    <LuUserCheck className="mt-0.5 h-5 w-5 shrink-0" />
                                    <p>
                                        Este cliente ya está registrado. No
                                        puedes crear una cuenta duplicada.
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-5">
                                    <p className="mb-3 text-main text-green-700">
                                        El cliente no está registrado. Los datos
                                        disponibles se cargarán en el formulario.
                                        La dirección deberá ingresarse
                                        manualmente.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={cargarDatos}
                                        className="rounded-lg bg-primary px-4 py-2.5 text-main font-medium text-white hover:bg-primary-hover"
                                    >
                                        Cargar datos al formulario
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}
        </ModalShell>
    );
}

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
    DataTableCard,
    DetailSection,
    TableActionButtons,
    TableStateRow,
} from "@/components/data";
import { Modal, SearchBar } from "@/components/ui";
import { getErrorMessage, normalizarTexto } from "@/lib";

import { equipoService } from "../api/equipment.service";
import type { EquipoResponse } from "../types";

interface EquipoTableProps {
    refreshKey?: number;
}

export default function EquipoTable({ refreshKey = 0 }: EquipoTableProps) {
    const [equipos, setEquipos] = useState<EquipoResponse[]>([]);
    const [busquedaCliente, setBusquedaCliente] = useState("");
    const [filtroCliente, setFiltroCliente] = useState("");
    const [reloadCount, setReloadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [selectedEquipo, setSelectedEquipo] = useState<EquipoResponse | null>(null);

    useEffect(() => {
        let isCurrent = true;
        const cargarEquipos = async () => {
            setIsLoading(true);
            setLoadError(false);
            try {
                const data = await equipoService.listarEquipos();
                if (isCurrent) setEquipos(data);
            } catch (error) {
                if (isCurrent) {
                    setLoadError(true);
                    toast.error(getErrorMessage(error, "No se pudieron cargar los equipos."));
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };
        void cargarEquipos();
        return () => {
            isCurrent = false;
        };
    }, [refreshKey, reloadCount]);

    const equiposFiltrados = filtroCliente
        ? equipos.filter((equipo) =>
            normalizarTexto(`${equipo.nombreCliente} ${equipo.cedulaCliente}`)
                .includes(normalizarTexto(filtroCliente)),
        )
        : equipos;

    return (
        <>
            <DataTableCard
                title="Equipos registrados"
                description="Consulta los equipos recibidos y sus datos iniciales."
                toolbar={
                    <SearchBar
                        value={busquedaCliente}
                        onChange={(valor) => {
                            setBusquedaCliente(valor);
                            if (!valor.trim()) setFiltroCliente("");
                        }}
                        onSearch={setFiltroCliente}
                        label="Buscar equipos por nombre o identificación del cliente"
                        placeholder="Buscar por nombre o identificación"
                    />
                }
                columns={[
                    { label: "Cliente" },
                    { label: "Tipo" },
                    { label: "Marca / modelo" },
                    { label: "Número de serie" },
                    { label: "Detalle", align: "right" },
                ]}
            >
                {isLoading ? (
                    <TableStateRow colSpan={5} state="loading" message="Cargando equipos..." />
                ) : loadError ? (
                    <TableStateRow
                        colSpan={5}
                        state="error"
                        message="No se pudo cargar la lista de equipos."
                        onRetry={() => setReloadCount((c) => c + 1)}
                    />
                ) : equiposFiltrados.length === 0 ? (
                    <TableStateRow
                        colSpan={5}
                        state="empty"
                        message={
                            filtroCliente
                                ? "No se encontraron equipos para ese cliente."
                                : "No se encontraron equipos."
                        }
                    />
                ) : (
                    equiposFiltrados.map((equipo) => (
                        <tr key={equipo.equipoId} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                                <div className="font-medium text-dark">{equipo.nombreCliente}</div>
                                <div className="text-sm text-gray-500">{equipo.cedulaCliente}</div>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{equipo.tipoEquipo.replaceAll("_", " ")}</td>
                            <td className="px-6 py-4 text-gray-600">{equipo.marca} {equipo.modelo}</td>
                            <td className="px-6 py-4 text-gray-600">{equipo.numeroSerie}</td>
                            <td className="px-6 py-4">
                                <TableActionButtons
                                    entityLabel={`equipo ${equipo.numeroSerie}`}
                                    onView={() => setSelectedEquipo(equipo)}
                                    viewTitle="Ver detalle del equipo"
                                />
                            </td>
                        </tr>
                    ))
                )}
            </DataTableCard>

            {selectedEquipo && (
                <Modal
                    title="Detalle del equipo"
                    description="Consulta la información y el estado inicial del equipo."
                    size="3xl"
                    onClose={() => setSelectedEquipo(null)}
                >
                    <div className="space-y-5 px-6 py-5">
                        <DetailSection
                            title="Cliente"
                            items={[
                                { label: "Nombre", value: selectedEquipo.nombreCliente || "No disponible" },
                                { label: "Identificación", value: selectedEquipo.cedulaCliente || "No disponible" },
                            ]}
                        />
                        <DetailSection
                            title="Datos del equipo"
                            items={[
                                { label: "Tipo de equipo", value: selectedEquipo.tipoEquipo.replaceAll("_", " "), preserveWhitespace: true },
                                { label: "Marca", value: selectedEquipo.marca || "No disponible", preserveWhitespace: true },
                                { label: "Modelo", value: selectedEquipo.modelo || "No disponible", preserveWhitespace: true },
                                { label: "Número de serie", value: selectedEquipo.numeroSerie || "No disponible", preserveWhitespace: true },
                                { label: "Color", value: selectedEquipo.color || "No disponible", preserveWhitespace: true },
                                { label: "Accesorios", value: selectedEquipo.accesorios || "No disponible", preserveWhitespace: true },
                            ]}
                        />
                        <DetailSection
                            title="Estado y recepción"
                            items={[
                                { label: "Estado físico inicial", value: selectedEquipo.estadoFisicoInicial, preserveWhitespace: true },
                                { label: "Falla reportada", value: selectedEquipo.fallaReportada, preserveWhitespace: true },
                                { label: "Observaciones", value: selectedEquipo.observaciones || "Sin observaciones", preserveWhitespace: true },
                            ]}
                        />
                        {selectedEquipo.fotografiaInicial && (
                            <DetailSection title="Fotografía inicial">
                                <div className="flex justify-center">
                                    <img
                                        src={selectedEquipo.fotografiaInicial}
                                        alt={`Estado inicial de ${selectedEquipo.tipoEquipo} ${selectedEquipo.marca} ${selectedEquipo.modelo}`}
                                        className="max-h-48 max-w-full rounded-lg border border-gray-200 bg-white object-contain"
                                    />
                                </div>
                            </DetailSection>
                        )}
                    </div>
                </Modal>
            )}
        </>
    );
}
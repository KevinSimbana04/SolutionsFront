import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { FormField } from "@/components/form";
import { Button, Input } from "@/components/ui";
import { getErrorMessage, sanitizarDireccion, soloDigitos, soloLetras } from "@/lib";
import { clienteService } from "../api/customer.service";
import { clienteSchema, type ClienteFormData } from "../schema/customer.schema";

const datosCliente = [
    { name: "identificacion", label: "Identificación", type: "text", placeholder: "Número de identificación del cliente" },
    { name: "nombres", label: "Nombres", type: "text", placeholder: "Nombres del cliente" },
    { name: "apellidos", label: "Apellidos", type: "text", placeholder: "Apellidos del cliente" },
] as const;

const datosContacto = [
    { name: "telefono", label: "Teléfono", type: "tel", placeholder: "Número de teléfono" },
    { name: "correo", label: "Correo electrónico", type: "email", placeholder: "Correo electrónico del cliente" },
    { name: "direccion", label: "Dirección", type: "text", placeholder: "Dirección completa del cliente" },
] as const;

interface ClienteFormProps {
    onCreated?: () => void;
}

export default function ClienteForm({ onCreated }: ClienteFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ClienteFormData>({
        resolver: zodResolver(clienteSchema),
        defaultValues: {
            identificacion: "",
            nombres: "",
            apellidos: "",
            telefono: "",
            correo: "",
            direccion: "",
        },
    });

    const onSubmit = async (data: ClienteFormData) => {
        try {
            const response = await clienteService.crearCliente(data);
            toast.success(response.mensaje || "Cliente creado correctamente.");
            reset();
            onCreated?.();

        } catch (error) {
            toast.error(getErrorMessage(error, "No se pudo crear el cliente. Inténtalo de nuevo."));
        }
    };

    return (
        <section className="w-full overflow-hidden rounded-xl bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-h1 text-dark">Registrar cliente</h1>
                    <p className="mb-6 mt-1 text-footer text-gray-500">
                        Completa los datos para crear una cuenta de cliente.
                    </p>
                </div>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <section aria-labelledby="cliente-datos-title" className="mb-5">
                    <h2 id="cliente-datos-title" className="mb-3 text-h3 text-primary">Identificación del cliente</h2>
                    <div className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
                        {datosCliente.map(({ name, label, type, placeholder }) => (
                            <FormField
                                key={name}
                                label={label}
                                htmlFor={`cliente-${name}`}
                                error={errors[name]?.message}
                                className="mb-4"
                            >
                                <Input
                                    id={`cliente-${name}`}
                                    type={type}
                                    autoComplete="off"
                                    placeholder={placeholder}
                                    {...(name === 'identificacion' ? {
                                        inputMode: 'numeric',
                                        pattern: '[0-9]*',
                                        maxLength: 10,
                                    } : {})}
                                    hasError={Boolean(errors[name])}
                                    {...register(name, name === 'identificacion' ? {
                                        onChange: (event) => {
                                            event.target.value = soloDigitos(event.target.value, 10);
                                        },
                                    } : name === 'nombres' || name === 'apellidos' ? {
                                        onChange: (event) => {
                                            event.target.value = soloLetras(event.target.value);
                                        },
                                    } : {})}
                                />
                            </FormField>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="cliente-contacto-title" className="mb-5">
                    <h2 id="cliente-contacto-title" className="mb-3 text-h3 text-primary">Contacto y domicilio</h2>
                    <div className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
                        {datosContacto.map(({ name, label, type, placeholder }) => (
                            <FormField
                                key={name}
                                label={label}
                                htmlFor={`cliente-${name}`}
                                error={errors[name]?.message}
                                className="mb-4"
                            >
                                <Input
                                    id={`cliente-${name}`}
                                    type={type}
                                    autoComplete={name === "correo" ? "email" : "off"}
                                    placeholder={placeholder}
                                    {...(name === 'telefono' ? {
                                        inputMode: 'numeric',
                                        pattern: '[0-9]*',
                                        maxLength: 10,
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
                                    } : {})}
                                />
                            </FormField>
                        ))}
                    </div>
                </section>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <Button
                        variant="secondary"
                        onClick={() => reset()}
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                    >
                        {isSubmitting ? "Guardando..." : "Crear cliente"}
                    </Button>
                </div>
            </form>
        </section>
    );
}
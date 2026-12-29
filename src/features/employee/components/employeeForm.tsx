import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import { FormField } from '@/components/form';
import { Button, Input, Select } from '@/components/ui';
import { getErrorMessage, sanitizarDireccion, soloDigitos, soloLetras } from '@/lib';
import { empleadoService } from '../api/employee.service';
import { empleadoSchema, type EmpleadoFormData } from '../schema/employee.schema';

const datosPersonales = [
    { name: 'identificacion', label: 'Identificación', type: 'text', placeholder: 'Número de identificación del empleado' },
    { name: 'nombres', label: 'Nombres', type: 'text', placeholder: 'Nombres del empleado' },
    { name: 'apellidos', label: 'Apellidos', type: 'text', placeholder: 'Apellidos del empleado' },
] as const;

const datosContacto = [
    { name: 'telefono', label: 'Teléfono', type: 'tel', placeholder: 'Número de teléfono' },
    { name: 'correo', label: 'Correo electrónico', type: 'email', placeholder: 'Correo electrónico del empleado' },
    { name: 'direccion', label: 'Dirección', type: 'text', placeholder: 'Dirección completa del empleado' },
] as const;

interface EmpleadoFormProps {
    onCreated?: () => void;
}

export default function EmpleadoForm({ onCreated }: EmpleadoFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<EmpleadoFormData>({
        resolver: zodResolver(empleadoSchema),
        defaultValues: {
            identificacion: '', nombres: '', apellidos: '',
            telefono: '', correo: '', direccion: '', cargo: ''
        },
    });

    const onSubmit = async (data: EmpleadoFormData) => {
        try {
            const response = await empleadoService.crearEmpleado(data);
            toast.success(response.mensaje || 'Empleado creado correctamente.');
            reset();
            onCreated?.();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo crear el empleado. Inténtalo de nuevo.'));
        }
    };

    return (
        <section className="w-full overflow-hidden rounded-xl bg-white p-6 shadow-sm sm:p-8 gap-4">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-h1 text-dark">Registrar empleado</h1>
                    <p className="mt-1 text-footer text-gray-500">
                        Completa los datos para crear una cuenta de empleado.</p>
                </div>
            </div>
            <form id="empleado-form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <section aria-labelledby="empleado-personales-title" className="mb-5">
                    <h2 id="empleado-personales-title" className="mb-3 text-h3 text-primary">Datos personales</h2>
                    <div className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
                        {datosPersonales.map(({ name, label, type, placeholder }) => (
                            <FormField
                                key={name}
                                label={label}
                                htmlFor={name}
                                error={errors[name]?.message}
                                className="mb-4"
                            >
                                <Input
                                    id={name}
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

                <section aria-labelledby="empleado-contacto-title" className="mb-5">
                    <h2 id="empleado-contacto-title" className="mb-3 text-h3 text-primary">Información de contacto</h2>
                    <div className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
                        {datosContacto.map(({ name, label, type, placeholder }) => (
                            <FormField
                                key={name}
                                label={label}
                                htmlFor={name}
                                error={errors[name]?.message}
                                className="mb-4"
                            >
                                <Input
                                    id={name}
                                    type={type}
                                    autoComplete={name === 'correo' ? 'email' : 'off'}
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

                <section aria-labelledby="empleado-laboral-title" className="mb-5">
                    <h2 id="empleado-laboral-title" className="mb-3 text-h3 text-primary">Perfil laboral</h2>
                    <div className="grid gap-x-6 sm:grid-cols-2">
                        <FormField
                            label="Cargo"
                            htmlFor="cargo"
                            error={errors.cargo?.message}
                            className="mb-4"
                        >
                            <Input
                                id="cargo"
                                type="text"
                                autoComplete="off"
                                placeholder="Cargo que desempeña el empleado"
                                hasError={Boolean(errors.cargo)}
                                {...register('cargo', {
                                    onChange: (event) => {
                                        event.target.value = soloLetras(event.target.value);
                                    },
                                })}
                            />
                        </FormField>

                        <FormField
                            label="Rol"
                            htmlFor="rol"
                            error={errors.rol?.message}
                            className="mb-4"
                        >
                            <Select
                                id="rol"
                                hasError={Boolean(errors.rol)}
                                {...register('rol')}
                            >
                                <option value="">Selecciona un rol</option>
                                <option value="ADMINISTRADOR">Administrador</option>
                                <option value="ADMINISTRATIVO">Administrativo</option>
                                <option value="TECNICO">Técnico</option>
                            </Select>
                        </FormField>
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
                        form="empleado-form"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                    >
                        {isSubmitting ? 'Guardando...' : 'Crear Empleado'}
                    </Button>
                </div>
            </form>
        </section>
    );
}
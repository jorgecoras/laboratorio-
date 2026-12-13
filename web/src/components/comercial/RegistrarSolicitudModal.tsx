import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../api/comercial.api';
import type { SolicitudCreateInput } from '../../types/comercial';
import { Modal } from '../ui/ModalForm';

type RegistrarSolicitudModalProps = {
  open: boolean;
  onClose: () => void;
};

export const RegistrarSolicitudModal = ({ open, onClose }: RegistrarSolicitudModalProps) => {
  const queryClient = useQueryClient();
  const [idCliente, setIdCliente] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [matriz, setMatriz] = useState('');
  const [tipoMuestra, setTipoMuestra] = useState('');
  const [ubicacion, setUbicacion] = useState('');

  const { data: clientes = [] } = useQuery({
    queryKey: ['comercial-clientes'],
    queryFn: comercialApi.getClientes,
    enabled: open,
  });

  const clienteOptions = clientes.filter((cliente) => cliente.activo);

  const mutation = useMutation({
    mutationFn: (payload: SolicitudCreateInput) => comercialApi.createSolicitud(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['comercial-solicitudes'] });
      reset();
      onClose();
    },
  });

  const reset = () => {
    setIdCliente('');
    setDescripcion('');
    setMatriz('');
    setTipoMuestra('');
    setUbicacion('');
    mutation.reset();
  };

  const cerrar = () => {
    reset();
    onClose();
  };

  const guardar = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({
      id_cliente: idCliente,
      descripcion,
      detalles_ambientales: [{ matriz_ambiental: matriz, tipo_muestra: tipoMuestra }],
      ubicaciones_muestreo: ubicacion ? [{ nombre: ubicacion }] : [],
    });
  };

  const errorMessage =
    mutation.error instanceof Error ? mutation.error.message : mutation.error ? 'No se pudo guardar la solicitud.' : null;

  return (
    <Modal title="Registrar solicitud" open={open} onClose={cerrar} className="max-w-2xl">
      <form onSubmit={guardar} className="space-y-4">
        <p className="text-sm text-slate-500">
          Guarda el alcance ambiental cuando el cliente no lo registró desde el portal.
        </p>
        <label className="block text-sm font-medium text-slate-700">
          Cliente
          <select
            required
            value={idCliente}
            onChange={(event) => setIdCliente(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="">Seleccione un cliente...</option>
            {clienteOptions.map((cliente) => (
              <option key={cliente.id_cliente} value={cliente.id_cliente}>
                {cliente.razon_social}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Descripción del requerimiento
          <textarea
            value={descripcion}
            onChange={(event) => setDescripcion(event.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            placeholder="Alcance solicitado por el cliente"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Matriz ambiental
            <input
              value={matriz}
              onChange={(event) => setMatriz(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              placeholder="Agua, aire, suelo..."
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Tipo de muestra
            <input
              value={tipoMuestra}
              onChange={(event) => setTipoMuestra(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Ubicación de muestreo
          <input
            value={ubicacion}
            onChange={(event) => setUbicacion(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </label>

        {errorMessage && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={cerrar}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={mutation.isPending || clienteOptions.length === 0}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {mutation.isPending ? 'Guardando...' : 'Guardar solicitud'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

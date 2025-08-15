import React, { useState, useEffect } from 'react';

const Formulario2 = ({ requestId, onDecisionMade, API_URL }) => {
  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const solicitudMap = {
    emailSolicitante: 'Email del Solicitante',
    nombreSolicitante: 'Nombre del Solicitante',
    tipoSolicitud: 'Tipo de Solicitud',
    quienAutoriza: 'Quien Autoriza',
    motivo: 'Motivo',
    idIngreso: 'ID Ingreso',
    docPaciente: 'Documento del Paciente',
    fechaHistoria: 'Fecha de Historia',
    tipoAtencion: 'Tipo de Atención',
  };

  useEffect(() => {
    const fetchSolicitud = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/solicitudes/${requestId}`);
        if (!response.ok) {
          throw new Error('No se pudo encontrar la solicitud');
        }
        const data = await response.json();
        setSolicitud(data);
      } catch (error) {
        setMensaje('Error: No se pudo cargar la solicitud.');
        console.error('Error al cargar la solicitud:', error);
      } finally {
        setLoading(false);
      }
    };
    if (requestId) {
      fetchSolicitud();
    }
  }, [requestId, API_URL]);

  const handleDecision = async (decision) => {
    try {
      const response = await fetch(`${API_URL}/solicitudes/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ decisionCoordinador: decision }),
      });

      if (!response.ok) {
        throw new Error('Error al procesar la decisión.');
      }
      onDecisionMade();
    } catch (error) {
      setMensaje('Error: No se pudo registrar la decisión.');
      console.error('Error al enviar la decisión:', error);
    }
  };

  if (loading) return <div className="text-center text-gray-500">Cargando solicitud...</div>;
  if (mensaje) return <div className="text-center text-red-500">{mensaje}</div>;
  if (!solicitud) return null;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-800 text-center">Gestión de Solicitud</h2>
      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <p className="text-sm font-medium text-gray-700">ID de Solicitud: <span className="font-mono">{solicitud.id}</span></p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
        {Object.entries(solicitud).map(([key, value]) => {
          if (solicitudMap[key] && value) {
            return (
              <div key={key} className="flex justify-between items-center">
                <p className="font-bold text-gray-700">{solicitudMap[key]}:</p>
                <p className="text-gray-600">{value}</p>
              </div>
            );
          }
          return null;
        })}
      </div>

      {solicitud.estado === 'Pendiente' && (
        <div className="flex justify-around items-center pt-4">
          <button onClick={() => handleDecision('Aceptada')} className="px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
            Aceptar
          </button>
          <button onClick={() => handleDecision('Rechazada')} className="px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
            Rechazar
          </button>
        </div>
      )}
    </div>
  );
};

export default Formulario2;

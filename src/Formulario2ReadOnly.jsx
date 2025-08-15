import React, { useState, useEffect } from 'react';

const Formulario2ReadOnly = ({ requestId, API_URL }) => {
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
    fecha_decision: 'Fecha de Decisión',
    estado: 'Estado',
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

  if (loading) return <div className="text-center text-gray-500">Cargando detalles de la solicitud...</div>;
  if (mensaje) return <div className="text-center text-red-500">{mensaje}</div>;
  if (!solicitud) return null;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-800 text-center">Detalles de la Solicitud</h2>
      
      <div className="bg-indigo-100 p-4 rounded-md text-indigo-700 text-sm">
        <p>
          La decisión sobre esta solicitud ya ha sido procesada. Aquí están los detalles.
        </p>
      </div>

      <div className="bg-gray-50 p-4 rounded-md border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
        {Object.entries(solicitud).map(([key, value]) => {
          if (solicitudMap[key] && value) {
            const displayValue = key === 'fecha_decision' 
              ? new Date(value).toLocaleDateString()
              : value;
            return (
              <div key={key} className="flex justify-between items-center">
                <p className="font-bold text-gray-700">{solicitudMap[key]}:</p>
                <p className="text-gray-600">{displayValue}</p>
              </div>
            );
          }
          return null;
        })}
      </div>

      <div className={`p-4 rounded-md text-center ${solicitud.estado === 'Aceptada' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} border-l-4 ${solicitud.estado === 'Aceptada' ? 'border-green-500' : 'border-red-500'}`}>
        <p className="font-bold text-lg">Decisión Final: {solicitud.estado}</p>
      </div>
    </div>
  );
};

export default Formulario2ReadOnly;

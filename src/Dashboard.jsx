import React, { useState, useEffect } from 'react';

const Dashboard = ({ authToken, onLogout, onManageRequest, API_URL }) => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSolicitudes = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/solicitudes-list`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': authToken,
          },
        });

        if (response.status === 403) {
            throw new Error('Acceso denegado. Por favor, inicia sesión de nuevo.');
        }

        if (!response.ok) {
          throw new Error('Error al obtener la lista de solicitudes.');
        }

        const data = await response.json();
        setSolicitudes(data);
      } catch (err) {
        setError(err.message);
        console.error(err);
        if (err.message && err.message.includes('Acceso denegado')) {
          onLogout(); 
        }
      } finally {
        setLoading(false);
      }
    };

    if (authToken) {
      fetchSolicitudes();
    }
  }, [authToken, onLogout, API_URL]);

  if (loading) {
    return <div className="text-center p-8">Cargando solicitudes...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4 text-indigo-700 text-center">Dashboard de Solicitudes</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID Solicitud
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre Solicitante
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tipo Solicitud
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Gestionar</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {solicitudes.map((solicitud) => (
              <tr key={solicitud.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {solicitud.id.substring(0, 8)}...
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{solicitud.nombreSolicitante}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{solicitud.tipoSolicitud}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(solicitud.fecha_solicitud).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${solicitud.estado === 'Aceptada' ? 'bg-green-100 text-green-800' :
                      solicitud.estado === 'Rechazada' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}
                  >
                    {solicitud.estado}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {solicitud.estado === 'Pendiente' && (
                    <a href="#" onClick={() => onManageRequest(solicitud.id)} className="text-indigo-600 hover:text-indigo-900">
                      Gestionar
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;

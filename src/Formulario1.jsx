import React, { useState } from 'react';

const Formulario1 = ({ onSolicitudEnviada, API_URL }) => {
  // Los nombres de los campos de estado aquí están en camelCase para coincidir con la convención de JavaScript
  const [formData, setFormData] = useState({
    emailSolicitante: '',
    nombreSolicitante: '',
    tipoSolicitud: '',
    quienAutoriza: '',
    motivo: '',
    idIngreso: '',
    docPaciente: '',
    fechaHistoria: '',
    tipoAtencion: '',
    adjunto: null,
  });
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 1.5 * 1024 * 1024) { // Validar tamaño máximo de 1.5 MB
      setMensaje('Error: El archivo no puede superar los 1.5 MB.');
      setFormData({ ...formData, adjunto: null }); // Limpiar el campo del archivo si es muy grande
    } else {
      setFormData({ ...formData, adjunto: file });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje('');

    try {
      // 1. Crear un objeto FormData para enviar datos y el archivo
      const dataToSend = new FormData();
      for (const key in formData) {
        if (key === 'adjunto' && formData.adjunto) {
          // 2. Adjuntar el archivo al FormData
          dataToSend.append(key, formData.adjunto, formData.adjunto.name);
        } else if (key !== 'adjunto') {
          // 3. Adjuntar el resto de los campos de texto
          dataToSend.append(key, formData[key]);
        }
      }

      // 4. Realizar la solicitud POST
      const response = await fetch(`${API_URL}/solicitudes`, {
        method: 'POST',
        // No es necesario definir 'Content-Type', el navegador lo hace automáticamente para FormData
        body: dataToSend, 
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al enviar la solicitud al backend.');
      }

      const result = await response.json();
      setMensaje(`✅ ${result.mensaje}`);
      onSolicitudEnviada();
    } catch (error) {
      console.error('Error al enviar la solicitud:', error);
      setMensaje(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-lg mx-auto">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Enviar Nueva Solicitud</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="emailSolicitante" className="block text-sm font-medium text-gray-700">Email del Solicitante</label>
            <input type="email" id="emailSolicitante" name="emailSolicitante" value={formData.emailSolicitante} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
          </div>
          <div>
            <label htmlFor="nombreSolicitante" className="block text-sm font-medium text-gray-700">Nombre Completo del Solicitante</label>
            <input type="text" id="nombreSolicitante" name="nombreSolicitante" value={formData.nombreSolicitante} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
          </div>
          <div>
            <label htmlFor="tipoSolicitud" className="block text-sm font-medium text-gray-700">Tipo de Solicitud</label>
            <select id="tipoSolicitud" name="tipoSolicitud" value={formData.tipoSolicitud} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2">
              <option value="">Seleccione...</option>
              <option value="Copia">Copia de Historia</option>
              <option value="Préstamo">Préstamo de Historia</option>
            </select>
          </div>
          <div>
            <label htmlFor="quienAutoriza" className="block text-sm font-medium text-gray-700">Quién Autoriza</label>
            <input type="text" id="quienAutoriza" name="quienAutoriza" value={formData.quienAutoriza} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
          </div>
        </div>
        <div>
          <label htmlFor="motivo" className="block text-sm font-medium text-gray-700">Motivo</label>
          <textarea id="motivo" name="motivo" rows="3" value={formData.motivo} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="idIngreso" className="block text-sm font-medium text-gray-700">ID del Ingreso (Si aplica)</label>
            <input type="text" id="idIngreso" name="idIngreso" value={formData.idIngreso} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
          </div>
          <div>
            <label htmlFor="docPaciente" className="block text-sm font-medium text-gray-700">Documento del Paciente</label>
            <input type="text" id="docPaciente" name="docPaciente" value={formData.docPaciente} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
          </div>
          <div>
            <label htmlFor="fechaHistoria" className="block text-sm font-medium text-gray-700">Fecha de Historia</label>
            <input type="date" id="fechaHistoria" name="fechaHistoria" value={formData.fechaHistoria} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
          </div>
          <div>
            <label htmlFor="tipoAtencion" className="block text-sm font-medium text-gray-700">Tipo de Atención</label>
            <select id="tipoAtencion" name="tipoAtencion" value={formData.tipoAtencion} onChange={handleInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2">
              <option value="">Seleccione...</option>
              <option value="Urgencias">Urgencias</option>
              <option value="Odontología">Odontología</option>
              <option value="Psicología">Psicología</option>
              <option value="Procedimientos">Procedimientos</option>
              <option value="Nutrición">Nutrición</option>
              <option value="Consulta Especializada">Consulta Especializada</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="adjunto" className="block text-sm font-medium text-gray-700">Adjuntar Archivo</label>
          <input
            type="file"
            id="adjunto"
            name="adjunto"
            onChange={handleFileChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
        >
          {loading ? 'Enviando...' : 'Enviar Solicitud'}
        </button>
      </form>
      {mensaje && (
        <div className={`mt-4 p-3 rounded-md text-sm text-center ${mensaje.startsWith('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {mensaje}
        </div>
      )}
    </div>
  );
};

export default Formulario1;

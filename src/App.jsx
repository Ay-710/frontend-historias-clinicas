import React, { useState, useEffect } from 'react';

// Define la URL base de tu API de backend
const API_URL = 'http://localhost:3000'; // Asegúrate de que este puerto coincida con tu backend

// Componente principal de la aplicación
const App = () => {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('form1');
  const [token, setToken] = useState(null); // Cambiado de requestId a token

  // La carga inicial es instantánea ya que no hay llamadas a Firebase/BD directas.
  useEffect(() => {
    setLoading(false);
  }, []);

  // Función para cambiar de vista y establecer el token de la solicitud
  const handleViewChange = (newView, tokenValue = null) => {
    setView(newView);
    setToken(tokenValue);
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-lg text-gray-700">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex items-center justify-center font-sans">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-4xl space-y-8">
        <h1 className="text-3xl font-bold text-center text-indigo-700">Sistema de Solicitud de Historia Clínica</h1>
        {view === 'form1' && <Formulario1 onSwitchToForm2={handleViewChange} />}
        {view === 'form2' && token && <Formulario2 token={token} onDecisionMade={() => setView('form2-readonly')} />}
        {view === 'form2-readonly' && token && <Formulario2ReadOnly token={token} />}
        {view === 'form2' && !token && (
          <div className="text-center text-red-500">
            Error: No se encontró la solicitud.
          </div>
        )}
      </div>
    </div>
  );
};

// Componente para el Formulario 1
const Formulario1 = ({ onSwitchToForm2 }) => {
  const [email, setEmail] = useState('');
  const [nombreSolicitante, setNombreSolicitante] = useState('');
  const [tipoSolicitud, setTipoSolicitud] = useState('Seleccione el Tipo de Solicitud');
  const [quienAutoriza, setQuienAutoriza] = useState('Seleccione el Coordinador');
  const [motivo, setMotivo] = useState('');
  const [idIngreso, setIdIngreso] = useState('');
  const [docPaciente, setDocPaciente] = useState('');
  const [fechaHistoria, setFechaHistoria] = useState('');
  const [tipoAtencion, setTipoAtencion] = useState('Seleccione el Tipo de Atención');
  const [adjunto, setAdjunto] = useState(null);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [submissionSuccessId, setSubmissionSuccessId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Opciones para los campos desplegables
  const tiposSolicitud = ['Seleccione el Tipo de Solicitud', 'Apertura', 'Cierre'];
  const autorizadores = [
    'Seleccione el Coordinador',
    'Katherine Joanna Rueda Caicedo',
    'Nohelia Gorethy Revelo Mafla',
    'Juan Pablo Pinzón Montenegro',
    'Sandra Idaly Zambrano Quiroz',
    'Ana Maria Benitez Bernal',
  ];
  const tiposAtencion = [
    'Seleccione el Tipo de Atención',
    'Consulta Externa',
    'Urgencias',
    'Odontología',
    'Psicología',
    'Procedimientos',
    'Nutrición',
    'Consulta especializada',
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // En un entorno real, aquí se subiría el archivo a un servidor.
      // Para esta demo, solo guardaremos el nombre del archivo.
      setAdjunto(file.name);
    }
  };

  const validateDate = (date) => {
    const today = new Date();
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(today.getDate() - 14);
    const inputDate = new Date(date);
    return inputDate >= twoWeeksAgo && inputDate <= today;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateDate(fechaHistoria)) {
      setSubmissionStatus({ success: false, message: 'La fecha de historia no puede ser mayor a dos semanas antes de la fecha actual.' });
      return;
    }

    setSubmitting(true);
    setSubmissionStatus(null);
    setSubmissionSuccessId(null);

    try {
      const solicitudData = {
        emailSolicitante: email,
        nombreSolicitante: nombreSolicitante,
        tipoSolicitud: tipoSolicitud,
        quienAutoriza: quienAutoriza,
        motivo: motivo,
        idIngreso: idIngreso,
        docPaciente: docPaciente,
        fechaHistoria: fechaHistoria,
        tipoAtencion: tipoAtencion,
        adjunto: adjunto,
      };

      // Envía la solicitud al backend
      const response = await fetch(`${API_URL}/solicitudes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(solicitudData),
      });

      if (!response.ok) {
        throw new Error('Error al enviar la solicitud al backend.');
      }

      const result = await response.json();
      
      setSubmissionSuccessId(result.id);
      setSubmissionStatus({
        success: true,
        message: 'Solicitud enviada con éxito. El coordinador ha sido notificado.',
      });
      
      // Limpiar el formulario
      setEmail('');
      setNombreSolicitante('');
      setMotivo('');
      setIdIngreso('');
      setDocPaciente('');
      setFechaHistoria('');
      setAdjunto(null);

    } catch (error) {
      console.error("Error al enviar la solicitud:", error);
      setSubmissionStatus({ success: false, message: 'Ocurrió un error al enviar la solicitud. Inténtalo de nuevo.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Formulario de Solicitud</h2>
      <p className="text-sm text-gray-500">Por favor, diligencie este formulario para solicitar una apertura o cierre de historia clínica.</p>
      
      {submissionStatus && (
        <div className={`p-4 rounded-md ${submissionStatus.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {submissionStatus.message}
          {/* Nota: El sistema de tokens no permite navegación directa desde el frontend por seguridad */}
          {submissionSuccessId && (
            <div className="mt-4">
              <p className="text-sm font-medium">El coordinador recibirá un email con un enlace único para revisar la solicitud.</p>
              <p className="text-xs text-gray-600 mt-1">ID de la solicitud: #{submissionSuccessId}</p>
            </div>
          )}
        </div>
      )}

      {/* Campos del formulario */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email del Solicitante</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          />
        </div>
        <div>
          <label htmlFor="nombreSolicitante" className="block text-sm font-medium text-gray-700">Nombre de Quién Solicita</label>
          <input
            type="text"
            id="nombreSolicitante"
            value={nombreSolicitante}
            onChange={(e) => setNombreSolicitante(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          />
        </div>
        <div>
          <label htmlFor="tipoSolicitud" className="block text-sm font-medium text-gray-700">Tipo de Solicitud</label>
          <select
            id="tipoSolicitud"
            value={tipoSolicitud}
            onChange={(e) => setTipoSolicitud(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          >
            {tiposSolicitud.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="quienAutoriza" className="block text-sm font-medium text-gray-700">Quién Autoriza</label>
          <select
            id="quienAutoriza"
            value={quienAutoriza}
            onChange={(e) => setQuienAutoriza(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          >
            {autorizadores.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="motivo" className="block text-sm font-medium text-gray-700">Motivo (Especificado)</label>
          <textarea
            id="motivo"
            rows="3"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          ></textarea>
        </div>
        <div>
          <label htmlFor="idIngreso" className="block text-sm font-medium text-gray-700">Id. Ingreso (Historia Clínica)</label>
          <input
            type="text"
            id="idIngreso"
            value={idIngreso}
            onChange={(e) => setIdIngreso(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          />
        </div>
        <div>
          <label htmlFor="docPaciente" className="block text-sm font-medium text-gray-700">Documento del paciente</label>
          <input
            type="text"
            id="docPaciente"
            value={docPaciente}
            onChange={(e) => setDocPaciente(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          />
        </div>
        <div>
          <label htmlFor="fechaHistoria" className="block text-sm font-medium text-gray-700">Fecha de historia</label>
          <input
            type="date"
            id="fechaHistoria"
            value={fechaHistoria}
            onChange={(e) => setFechaHistoria(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          />
          {!validateDate(fechaHistoria) && fechaHistoria && (
            <p className="mt-1 text-xs text-red-500">La fecha no puede ser mayor a dos semanas antes de hoy.</p>
          )}
        </div>
        <div>
          <label htmlFor="tipoAtencion" className="block text-sm font-medium text-gray-700">Tipo de Atención</label>
          <select
            id="tipoAtencion"
            value={tipoAtencion}
            onChange={(e) => setTipoAtencion(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
          >
            {tiposAtencion.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="adjunto" className="block text-sm font-medium text-gray-700">Adjuntar Documento</label>
          <input
            type="file"
            id="adjunto"
            onChange={handleFileChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>
      </div>
      
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="w-full md:w-auto px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:opacity-50"
        >
          {submitting ? 'Enviando...' : 'Enviar Solicitud'}
        </button>
      </div>
    </form>
  );
};

// Componente para el Formulario 2 (Coordinador) - Para tomar la decisión
const Formulario2 = ({ token, onDecisionMade }) => {
  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchSolicitud = async () => {
      setLoading(true);
      try {
        // Cambiado para usar la ruta correcta del backend
        const response = await fetch(`${API_URL}/solicitud/${token}`);
        if (!response.ok) {
          throw new Error('Error al obtener la solicitud.');
        }
        const data = await response.json();
        
        if (data.estado !== 'Pendiente') {
          // Si la decisión ya fue tomada, notificar al componente padre para cambiar a la vista de solo lectura
          onDecisionMade();
          return;
        }
        
        setSolicitud(data);
      } catch (error) {
        console.error("Error al obtener la solicitud:", error);
        setSolicitud(null);
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchSolicitud();
    }
  }, [token, onDecisionMade]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!decision) {
      setSubmissionStatus({ success: false, message: 'Por favor, selecciona una decisión.' });
      return;
    }

    setSubmitting(true);
    setSubmissionStatus(null);
    try {
      // Cambiado para usar la ruta correcta del backend y el formato de datos esperado
      const response = await fetch(`${API_URL}/solicitud/${token}/decision`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision: decision }), // Cambiado el nombre del campo
      });

      if (!response.ok) {
        throw new Error('Error al procesar la solicitud.');
      }
      
      // Notificar al componente padre que la decisión fue tomada
      onDecisionMade();

    } catch (error) {
      console.error("Error al actualizar la solicitud:", error);
      setSubmissionStatus({ success: false, message: 'Ocurrió un error al procesar la solicitud. Inténtalo de nuevo.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center text-gray-700">Cargando datos de la solicitud...</div>;
  }

  if (!solicitud) {
    return <div className="text-center text-red-500">Solicitud no encontrada.</div>;
  }
  
  // Mapea los nombres de las columnas de la base de datos a nombres amigables
  const solicitudMap = {
    'id_ingreso': 'Id. Ingreso',
    'doc_paciente': 'Doc. Paciente',
    'email_solicitante': 'Email Solicitante',
    'nombre_solicitante': 'Nombre Solicitante',
    'tipo_solicitud': 'Tipo de Solicitud',
    'quien_autoriza': 'Quién Autoriza',
    'motivo': 'Motivo',
    'fecha_historia': 'Fecha de Historia',
    'tipo_atencion': 'Tipo de Atención',
    'adjunto': 'Documento Adjunto',
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Revisión de Solicitud de Historia Clínica</h2>
      <p className="text-sm text-gray-500">A continuación se muestran los datos de la solicitud para su revisión.</p>

      {submissionStatus && (
        <div className={`p-4 rounded-md ${submissionStatus.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {submissionStatus.message}
        </div>
      )}

      {/* Información de la solicitud */}
      <div className="bg-gray-50 p-4 rounded-md border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
        {Object.entries(solicitud).map(([key, value]) => {
          if (solicitudMap[key]) {
            return (
              <div key={key} className="flex justify-between items-center">
                <p className="font-bold text-gray-700">{solicitudMap[key]}:</p>
                <p className="text-gray-600">{value || 'Ninguno'}</p>
              </div>
            );
          }
          return null;
        })}
      </div>
      
      {/* Formulario de decisión */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Decisión del Coordinador</h3>
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              name="decision"
              value="Aceptada"
              checked={decision === 'Aceptada'}
              onChange={(e) => setDecision(e.target.value)}
              className="form-radio h-4 w-4 text-green-600"
            />
            <span className="text-gray-700">Aceptar</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="radio"
              name="decision"
              value="Rechazada"
              checked={decision === 'Rechazada'}
              onChange={(e) => setDecision(e.target.value)}
              className="form-radio h-4 w-4 text-red-600"
            />
            <span className="text-gray-700">Rechazar</span>
          </label>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:opacity-50"
        >
          {submitting ? 'Enviando...' : 'Enviar Decisión'}
        </button>
      </form>
    </div>
  );
};

// Componente para el Formulario 2 (solo lectura) - "Frontend 3"
const Formulario2ReadOnly = ({ token }) => {
  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSolicitud = async () => {
      setLoading(true);
      try {
        // Cambiado para usar la ruta correcta del backend
        const response = await fetch(`${API_URL}/solicitud/${token}`);
        if (!response.ok) {
          throw new Error('Error al obtener la solicitud.');
        }
        const data = await response.json();
        setSolicitud(data);
      } catch (error) {
        console.error("Error al obtener la solicitud:", error);
        setSolicitud(null);
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchSolicitud();
    }
  }, [token]);

  if (loading) {
    return <div className="text-center text-gray-700">Cargando datos de la solicitud...</div>;
  }

  if (!solicitud) {
    return <div className="text-center text-red-500">Solicitud no encontrada.</div>;
  }

  const solicitudMap = {
    'id_ingreso': 'Id. Ingreso',
    'doc_paciente': 'Doc. Paciente',
    'email_solicitante': 'Email Solicitante',
    'nombre_solicitante': 'Nombre Solicitante',
    'tipo_solicitud': 'Tipo de Solicitud',
    'quien_autoriza': 'Quién Autoriza',
    'motivo': 'Motivo',
    'fecha_historia': 'Fecha de Historia',
    'tipo_atencion': 'Tipo de Atención',
    'adjunto': 'Documento Adjunto',
    'fecha_decision': 'Fecha de Decisión',
    'decision_coordinador': 'Decisión del Coordinador',
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl shadow-inner bg-gray-100 border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 text-center">Decisión de la Solicitud Registrada</h2>
        <p className="mt-2 text-sm text-center text-gray-600">
          La decisión sobre esta solicitud ya ha sido procesada. Aquí están los detalles.
        </p>
      </div>

      {/* Información de la solicitud en modo de solo lectura */}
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

      {/* Mensaje de decisión final */}
      <div className={`p-4 rounded-md text-center ${solicitud.estado === 'Aceptada' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} border-l-4 ${solicitud.estado === 'Aceptada' ? 'border-green-500' : 'border-red-500'}`}>
        <p className="font-bold text-lg">Decisión Final: {solicitud.estado}</p>
        <p className="mt-3 text-xs text-yellow-700 bg-yellow-50 p-2 rounded-md">
          Este enlace ya ha sido usado. Si existe algún error, por favor comuníquese con el centro de estadística.
        </p>
      </div>
    </div>
  );
};

export default App;
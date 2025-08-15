import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'  // <- Esta línea debe apuntar a tu archivo
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
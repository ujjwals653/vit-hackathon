import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AlertsRealtimeProvider } from './hooks/useRealtime'
import { DemoProvider } from './context/DemoContext'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DemoProvider>
      <AlertsRealtimeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AlertsRealtimeProvider>
    </DemoProvider>
  </React.StrictMode>,
)

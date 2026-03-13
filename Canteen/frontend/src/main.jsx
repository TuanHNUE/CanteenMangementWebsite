import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./assets/scss/icons.scss";
import "./assets/scss/app.scss";
import "./assets/scss/themes.scss";
import "./assets/scss/custom.scss";
import './index.css'
import App from './App.jsx'
import { ToastProvider } from './components/Common/ToastNotification'
//import ToastNotification from './components/Common/ToastNotification'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <App />
      {/* <ToastNotification /> */}
    </ToastProvider>
  </StrictMode>,
)

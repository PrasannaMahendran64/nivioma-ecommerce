import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: "#0b2415",
            color: "#ffffff",
            border: "1px solid #31563c",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
          },
          success: {
            iconTheme: {
              primary: "#86efac",
              secondary: "#0b2415",
            },
          },
          error: {
            iconTheme: {
              primary: "#f87171",
              secondary: "#0b2415",
            },
          },
        }}
      />
  </StrictMode>,
)

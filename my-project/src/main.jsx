import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import { BrowserRouter } from 'react-router-dom'
import { Toaster } from "react-hot-toast";

import { GoogleOAuthProvider } from "@react-oauth/google";


import Routers from './routes/Routers.jsx'
import ScrollToTop from './Components/common/ScrollToTop.jsx'
import { AuthProvider } from './context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "387541158258-dpj91igbi832daam2tb59gaukls77hg7.apps.googleusercontent.com"}>
  <StrictMode>
    <BrowserRouter>
    <AuthProvider>
      <ScrollToTop/>
      <Toaster position="top-right" />
      <Routers/>
      </AuthProvider>
    
    </BrowserRouter>

    
  </StrictMode>,
  </GoogleOAuthProvider>
)

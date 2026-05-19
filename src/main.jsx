import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Swal from 'sweetalert2';
window.Swal = Swal; // Make SweetAlert2 globally available if needed

createRoot(document.getElementById('root')).render(
<StrictMode>
<Router>
<AuthProvider>
<App />
</AuthProvider>
</Router>
</StrictMode>,
);


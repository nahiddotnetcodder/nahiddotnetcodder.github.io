import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Allow clean direct paths like /admin or /login to resolve to HashRouter routes
const cleanPath = window.location.pathname.replace(/\/+$/, '');
if ((cleanPath === '/admin' || cleanPath === '/login') && !window.location.hash) {
  window.location.replace(`${window.location.origin}/#${cleanPath}`);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

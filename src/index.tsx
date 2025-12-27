import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { App } from './App';
const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<React.StrictMode>
    <App />
  </React.StrictMode>);
// Update document title
document.title = 'CarePass - Asistente de pases clínicos UCI';
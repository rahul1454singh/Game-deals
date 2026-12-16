/**
 * @file src/main.jsx
 * @description Application entry point mounting the React 18 root and importing global Tailwind & design-token stylesheets.
 * @layer Config
 * @usedBy index.html.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

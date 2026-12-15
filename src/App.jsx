/**
 * @file src/App.jsx
 * @description Root React application wrapping BrowserRouter and AppRoutes while syncing global theme.
 * @layer View
 * @usedBy src/main.jsx.
 */

import { BrowserRouter } from 'react-router-dom';
import './controllers/theme.controller.js';
import { AppRoutes } from './routes/app-routes.config.jsx';

/**
 * Root storefront application component.
 * @returns {JSX.Element} Router-wrapped storefront app.
 */
export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;

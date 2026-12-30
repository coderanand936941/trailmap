import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import RootApp from '@app-entry';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootApp />
  </StrictMode>
);

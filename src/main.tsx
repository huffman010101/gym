import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@fontsource/rajdhani/latin-500.css';
import '@fontsource/rajdhani/latin-600.css';
import '@fontsource/rajdhani/latin-700.css';
import '@fontsource/orbitron/latin-700.css';
import '@fontsource/orbitron/latin-900.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import './index.css';
import archivo from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
import { startSync } from './lib/sync';
import { startTheme } from './lib/themes';

startTheme();
// The extra-wide title face (Summit look). Added here because the package's own CSS also pulls in alphabets the app never uses.
document.fonts?.add(new FontFace('Archivo Wide', `url(${archivo}) format('woff2')`, { weight: '100 900', stretch: '62% 125%', display: 'swap' }));
startSync();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

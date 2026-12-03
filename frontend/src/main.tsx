import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root')!;
const appNode = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

const prerenderedPath = rootEl.getAttribute('data-prerendered-path');
const currentPath =
  window.location.pathname === '/'
    ? '/'
    : window.location.pathname.replace(/\/+$/, '');

if (rootEl.hasChildNodes() && prerenderedPath && prerenderedPath === currentPath) {
  ReactDOM.hydrateRoot(rootEl, appNode);
} else {
  ReactDOM.createRoot(rootEl).render(appNode);
}

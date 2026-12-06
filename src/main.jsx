import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/index.css';
import './styles/content-pages.css';
import App from './App.jsx';
import { HeadProvider } from './components/SEO';
import { RouterProvider } from './components/Router';
import { initGA4 } from './config/analytics';

initGA4();

const initialData = window.__INITIAL_DATA__ || null;
const application = (
  <StrictMode>
    <HeadProvider>
      <RouterProvider>
        <App initialData={initialData} />
      </RouterProvider>
    </HeadProvider>
  </StrictMode>
);
const rootElement = document.getElementById('root');

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, application);
} else {
  createRoot(rootElement).render(application);
}

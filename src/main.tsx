import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {LanguageProvider} from './i18n/LanguageContext';
import './index.css';

if (
  typeof window !== 'undefined' &&
  (window.location.protocol === 'https:' ||
    window.location.protocol === 'http:')
) {
  registerSW({immediate: true});
}

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);

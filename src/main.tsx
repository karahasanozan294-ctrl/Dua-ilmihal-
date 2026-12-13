import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {LanguageProvider} from './i18n/LanguageContext';
import './index.css';

if (typeof window !== 'undefined') {
  if (import.meta.env.PROD) {
    if (
      window.location.protocol === 'https:' ||
      window.location.protocol === 'http:'
    ) {
      registerSW({immediate: true});
    }
  } else if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => {
        void reg.unregister();
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorProvider } from "./context/ErrorContext";
import {ErrorBoundary} from "./components/error/ErrorBoundary.tsx";
import { registerSW } from "virtual:pwa-register";

registerSW({
    immediate: true,

    onRegisteredSW(_swUrl, registration) {
        if (!registration) return;

        const checkForUpdates = () => {
            if (document.visibilityState === "visible") {
                void registration.update();
            }
        };

        document.addEventListener("visibilitychange", checkForUpdates);
        window.addEventListener("focus", checkForUpdates);
        window.setInterval(checkForUpdates, 60 * 60 * 1000);
    },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <ErrorProvider>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
      </ErrorProvider>
  </StrictMode>,
)

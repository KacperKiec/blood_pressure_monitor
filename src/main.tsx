import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorProvider } from "./context/ErrorContext";
import { ThemeProvider } from "./context/ThemeContext";
import {ErrorBoundary} from "./components/error/ErrorBoundary.tsx";
import { registerSW } from "virtual:pwa-register";

registerSW({
    immediate: true,
});

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ThemeProvider>
            <ErrorProvider>
                <ErrorBoundary>
                    <App />
                </ErrorBoundary>
            </ErrorProvider>
        </ThemeProvider>
    </StrictMode>,
)

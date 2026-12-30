import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBoundaryProps {
    children: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

export class ErrorBoundary extends Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
> {
    state: ErrorBoundaryState = {
        hasError: false,
    };

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("React rendering error:", error, errorInfo);
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-(--color-background) px-5">
                    <div className="w-full max-w-md rounded-3xl bg-(--color-card) p-8 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-400/10">
                            <AlertTriangle
                                size={30}
                                className="text-red-500"
                            />
                        </div>

                        <h1 className="text-xl font-bold text-(--color-text)">
                            Coś poszło nie tak
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-(--color-text-secondary)">
                            Wystąpił nieoczekiwany problem podczas wyświetlania
                            aplikacji. Spróbuj uruchomić ją ponownie.
                        </p>

                        <button
                            type="button"
                            onClick={this.handleReload}
                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-(--color-primary) px-4 py-3 font-semibold text-white transition hover:opacity-90"
                        >
                            <RefreshCw size={18} />
                            Odśwież aplikację
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
import { useState } from "react";
import { Sun, Moon } from "lucide-react";
import { requestEmailLinking, requestLoginLink  } from "../services/authService.ts";
import { useError } from "../context/ErrorContext";
import { useTheme } from "../context/ThemeContext";
import type { User } from "@supabase/supabase-js";
import {Card} from "../components/ui/Card.tsx";

interface SettingsPageProps {
    user: User | null;
    isLoading: boolean;
    isAnonymous: boolean;
    email: string | null;
    signOut: () => Promise<void>;
}

export function SettingsPage({
                                 user,
                                 isLoading,
                                 isAnonymous,
                                 email,
                                 signOut,
                             }: SettingsPageProps) {
    const {showError} = useError();

    const [emailInput, setEmailInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const [loginEmail, setLoginEmail] = useState("");
    const [isLoginSending, setIsLoginSending] = useState(false);
    const [loginEmailSent, setLoginEmailSent] = useState(false);
    const { darkMode, setDarkMode } = useTheme();

    async function handleEmailLinking(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (isSending) return;

        setIsSending(true);
        setEmailSent(false);

        try {
            await requestEmailLinking(emailInput);
            setEmailSent(true);
        } catch (error) {
            showError(
                error,
                "Nie udało się wysłać wiadomości. Sprawdź adres e-mail i spróbuj ponownie."
            );
        } finally {
            setIsSending(false);
        }
    }

    async function handleLoginLink(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isLoginSending) return;

        setIsLoginSending(true);
        setLoginEmailSent(false);

        try {
            await requestLoginLink(loginEmail);
            setLoginEmailSent(true);
        } catch (error) {
            showError(
                error,
                "Nie udało się wysłać linku logowania. Spróbuj ponownie."
            );
        } finally {
            setIsLoginSending(false);
        }
    }

    if (isLoading) {
        return (
            <section>
                <h1 className="text-2xl font-bold">Ustawienia</h1>
                <p className="mt-2 text-sm text-(--color-text-secondary)">
                    Sprawdzanie stanu konta...
                </p>
            </section>
        );
    }


    return (
        <Card>
            <div className="flex flex-row justify-between">
                <h1 className="text-2xl font-bold">Ustawienia</h1>

                <button
                    type="button"
                    role="switch"
                    aria-checked={darkMode}
                    aria-label="Pora pomiaru"
                    onClick={() => setDarkMode((prev) => !prev)}
                    className={`relative flex h-8 w-15 items-center rounded-full mt-1 p-0.75 transition-colors duration-200 ${
                        darkMode ? "bg-slate-600" : "bg-amber-400"
                    }`}
                >
                        <span
                            className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                                darkMode ? "translate-x-7.5" : "translate-x-0"
                            }`}
                        >
                            {darkMode ? (
                                <Moon size={15} className="text-slate-600 mt-1 ml-1" />
                            ) : (
                                <Sun size={15} className="text-amber-500 mt-1 ml-1" />
                            )}
                        </span>
                </button>
            </div>

            <div className="mt-6 rounded-2xl border border-(--color-border) bg-(--color-card) p-4 pt-2">
                {!user ? (
                    <p className="text-sm text-(--color-text-secondary)">
                        Brak aktywnej sesji użytkownika.
                    </p>
                ) : (
                    <>
                        <div className="mt-3 space-y-3">
                            <div>
                                <p className="text-sm text-(--color-text-secondary)">
                                    Status konta
                                </p>
                                <p className="font-medium">
                                    {isAnonymous
                                        ? "Konto anonimowe"
                                        : "Konto powiązane"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-(--color-text-secondary)">
                                    Adres e-mail
                                </p>
                                <p className="font-medium">
                                    {email ?? "Niepowiązany"}
                                </p>
                            </div>

                            {!isAnonymous && (
                                <button
                                    type="button"
                                    onClick={signOut}
                                    className="mt-6 w-full rounded-xl border border-(--color-border) px-4 py-3 font-medium text-(--color-text) transition-colors hover:bg-(--color-background)"
                                >
                                    Wyloguj
                                </button>
                            )}
                        </div>

                        {isAnonymous && (
                            <div className="mt-6 border-t border-(--color-border) pt-5">
                                <h3 className="font-semibold">
                                    Zabezpiecz swoje konto
                                </h3>

                                <p className="mt-1 text-sm text-(--color-text-secondary)">
                                    Powiąż adres e-mail, aby móc odzyskać
                                    dostęp do swoich pomiarów na innym urządzeniu.
                                </p>

                                <form
                                    onSubmit={handleEmailLinking}
                                    className="mt-4 space-y-3"
                                >
                                    <div>
                                        <label
                                            htmlFor="account-email"
                                            className="mb-1 block text-sm font-medium"
                                        >
                                            Adres e-mail
                                        </label>

                                        <input
                                            id="account-email"
                                            type="email"
                                            value={emailInput}
                                            onChange={(event) => {
                                                setEmailInput(event.target.value);
                                                setEmailSent(false);
                                            }}
                                            placeholder="twoj@email.com"
                                            required
                                            autoComplete="email"
                                            className="w-full rounded-xl border border-(--color-border) bg-(--color-background) px-4 py-3 text-sm text-(--color-text) outline-none transition-colors focus:border-(--color-primary) focus:ring-2 focus:ring-(--color-primary)/20"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSending}
                                        className="w-full rounded-xl bg-(--color-primary) px-4 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isSending
                                            ? "Wysyłanie..."
                                            : "Wyślij link potwierdzający"}
                                    </button>
                                </form>

                                {emailSent && (
                                    <p
                                        role="status"
                                        className="mt-3 text-sm text-green-700"
                                    >
                                        Wiadomość została wysłana. Sprawdź
                                        swoją skrzynkę e-mail i kliknij link
                                        potwierdzający.
                                    </p>
                                )}
                            </div>
                        )}
                    </>
                )}

                {(!user || isAnonymous) && (
                    <div className="mt-6 border-t border-(--color-border) pt-5">
                        <h3 className="font-semibold">
                            Masz już konto?
                        </h3>

                        <p className="mt-1 text-sm text-(--color-text-secondary)">
                            Zaloguj się na istniejące konto, aby uzyskać dostęp
                            do zapisanych pomiarów.
                        </p>

                        <form
                            onSubmit={handleLoginLink}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Adres e-mail konta
                                </label>

                                <input
                                    id="login-email"
                                    type="email"
                                    value={loginEmail}
                                    onChange={(event) => {
                                        setLoginEmail(event.target.value);
                                        setLoginEmailSent(false);
                                    }}
                                    placeholder="twoj@email.com"
                                    required
                                    autoComplete="email"
                                    className="w-full rounded-xl border border-(--color-border) bg-(--color-background) px-4 py-3 text-sm text-(--color-text) outline-none transition-colors focus:border-(--color-primary) focus:ring-2 focus:ring-(--color-primary)/20"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoginSending}
                                className="w-full rounded-xl border border-(--color-border) px-4 py-3 font-medium text-(--color-text) transition-colors hover:bg-(--color-background) disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isLoginSending
                                    ? "Wysyłanie..."
                                    : "Wyślij link logowania"}
                            </button>
                        </form>

                        {loginEmailSent && (
                            <p
                                role="status"
                                className="mt-3 text-sm text-green-700"
                            >
                                Jeśli konto istnieje, wiadomość z linkiem logowania
                                została wysłana. Sprawdź swoją skrzynkę e-mail.
                            </p>
                        )}
                    </div>
                )}
            </div>

            <div className="mt-6 rounded-2xl border border-(--color-border) bg-(--color-card) p-4">
                <h3 className="font-semibold">Informacje o aplikacji</h3>

                <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-(--color-text-secondary)">Wersja</span>
                        <span className="font-medium">{__APP_VERSION__}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-(--color-text-secondary)">Data wydania</span>
                        <span className="font-medium">
                            {new Date(__BUILD_DATE__).toLocaleDateString("pl-PL")}
                        </span>
                    </div>
                </div>
            </div>

        </Card>
    );
}
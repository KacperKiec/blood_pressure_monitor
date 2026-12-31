import { db } from "../db/database";
import {supabaseService} from "./supabaseService.ts";
import {syncPendingMeasurements} from "./syncMeasurementService.ts";

export async function getOrCreateAnonymousUser() {
    const {
        data: sessionData,
        error: sessionError,
    } = await supabaseService.auth.getSession();

    if (sessionError) throw sessionError;

    if (sessionData.session) {
        return sessionData.session.user;
    }

    const { data, error } =
        await supabaseService.auth.signInAnonymously();

    if (error) throw error;

    if (!data.user) {
        throw new Error(
            "Nie udało się utworzyć użytkownika."
        );
    }

    return data.user;
}

export async function requestEmailLinking(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
        throw new Error("Podaj adres e-mail.");
    }

    const { data: userData, error: userError } =
        await supabaseService.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
        throw new Error("Nie znaleziono zalogowanego użytkownika.");
    }

    if (!user.is_anonymous) {
        throw new Error("To konto nie jest kontem anonimowym.");
    }

    const { error } = await supabaseService.auth.updateUser(
        { email: normalizedEmail },
        { emailRedirectTo: window.location.origin }
    );

    if (error) throw error;
}

export async function requestLoginLink(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
        throw new Error("Podaj adres e-mail.");
    }

    const { data: userData, error: userError } =
        await supabaseService.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (user?.is_anonymous) {
        const { data, error } = await supabaseService.functions.invoke(
            "prepare-anonymous-deletion",
            {
                body: { email: normalizedEmail },
            }
        );

        if (error) throw error;

        if (!data?.success || !data?.token) {
            throw new Error(
                data?.error ?? "Nie udało się przygotować logowania."
            );
        }

        localStorage.setItem(
            "bp-pending-anonymous-deletion-token",
            data.token
        );
    }

    const { error } = await supabaseService.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
            shouldCreateUser: false,
            emailRedirectTo: window.location.origin,
        },
    });

    if (error) {
        localStorage.removeItem(
            "bp-pending-anonymous-deletion-token"
        );
        throw error;
    }
}

export async function signOut(): Promise<void> {
    if (!navigator.onLine) {
        const pendingCount = await db.syncQueue.count();

        if (pendingCount > 0) {
            throw new Error(
                "Brak połączenia z internetem. Połącz się z siecią, aby bezpiecznie się wylogować i nie utracić niezapisanych danych."
            );
        }
    }

    let result = await syncPendingMeasurements();

    while (result.remaining > 0) {
        if (!navigator.onLine) {
            throw new Error(
                "Synchronizacja została przerwana. Dane pozostały na urządzeniu."
            );
        }

        result = await syncPendingMeasurements();
    }

    const { error } = await supabaseService.auth.signOut({
        scope: "local",
    });

    if (error) {
        throw error;
    }

    await db.transaction("rw", db.measurements, db.syncQueue, async () => {
        await db.measurements.clear();
        await db.syncQueue.clear();
    });

    localStorage.removeItem("bp-local-user-id");
    localStorage.setItem("bp-logged-out", "true");
}

"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import type { PublicUser } from "@/lib/auth/types";
import { asset } from "@/lib/asset";

type AuthResult =
	| { ok: true; user: PublicUser }
	| { ok: false; error: string };

type RegisterInput = {
	email: string;
	password: string;
	displayName: string;
	role: "listener" | "artist";
	offerAccepted?: boolean;
};

type AuthContextValue = {
	user: PublicUser | null;
	loading: boolean;
	login: (email: string, password: string) => Promise<AuthResult>;
	register: (input: RegisterInput) => Promise<AuthResult>;
	logout: () => Promise<void>;
	refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function parseResponse(res: Response): Promise<AuthResult> {
	const data = (await res.json().catch(() => null)) as
		| { user?: PublicUser; message?: string }
		| null;
	if (res.ok && data?.user) return { ok: true, user: data.user };
	return { ok: false, error: data?.message || "Не удалось выполнить запрос" };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<PublicUser | null>(null);
	const [loading, setLoading] = useState(true);

	const refresh = useCallback(async () => {
		try {
			const res = await fetch(asset("/api/auth/me"), { cache: "no-store" });
			const data = (await res.json().catch(() => null)) as {
				user?: PublicUser | null;
			} | null;
			setUser(data?.user ?? null);
		} catch {
			setUser(null);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void refresh();
	}, [refresh]);

	const login = useCallback(async (email: string, password: string) => {
		const res = await fetch(asset("/api/auth/login"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password }),
		});
		const result = await parseResponse(res);
		if (result.ok) setUser(result.user);
		return result;
	}, []);

	const register = useCallback(async (input: RegisterInput) => {
		const res = await fetch(asset("/api/auth/register"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(input),
		});
		const result = await parseResponse(res);
		if (result.ok) setUser(result.user);
		return result;
	}, []);

	const logout = useCallback(async () => {
		await fetch(asset("/api/auth/logout"), { method: "POST" }).catch(() => undefined);
		setUser(null);
	}, []);

	const value = useMemo(
		() => ({ user, loading, login, register, logout, refresh }),
		[user, loading, login, register, logout, refresh],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}

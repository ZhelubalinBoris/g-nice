import { createHmac, timingSafeEqual } from "node:crypto";
import type { Role } from "./types";

export const SESSION_COOKIE = "gnice_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 дней

type SessionPayload = {
	sub: string;
	role: Role;
	email: string;
	exp: number;
};

function secret(): string {
	const value = process.env.SESSION_SECRET;
	if (value && value.length >= 32) return value;
	if (process.env.NODE_ENV === "production") {
		throw new Error("SESSION_SECRET must be set (at least 32 characters)");
	}
	return "dev-only-gnice-session-secret-change-me-2026";
}

function sign(input: string): string {
	return createHmac("sha256", secret()).update(input).digest("base64url");
}

export function createSessionToken(input: {
	userId: string;
	role: Role;
	email: string;
}): string {
	const payload: SessionPayload = {
		sub: input.userId,
		role: input.role,
		email: input.email,
		exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
	};
	const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
	return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
	if (!token) return null;
	const [body, signature] = token.split(".");
	if (!body || !signature) return null;
	const expected = sign(body);
	const a = Buffer.from(signature);
	const b = Buffer.from(expected);
	if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
	try {
		const payload = JSON.parse(
			Buffer.from(body, "base64url").toString("utf8"),
		) as SessionPayload;
		if (!payload?.sub || !payload?.exp || payload.exp < Date.now() / 1000)
			return null;
		if (!["listener", "artist", "admin"].includes(payload.role)) return null;
		return payload;
	} catch {
		return null;
	}
}

import { NextResponse } from "next/server";
import { AuthError } from "./store";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "./token";

export function cookieIsSecure(): boolean {
	if (process.env.COOKIE_SECURE === "true") return true;
	if (process.env.COOKIE_SECURE === "false") return false;
	return process.env.NODE_ENV === "production";
}

export function withSession(response: NextResponse, token: string): NextResponse {
	response.cookies.set({
		name: SESSION_COOKIE,
		value: token,
		httpOnly: true,
		sameSite: "lax",
		secure: cookieIsSecure(),
		path: "/",
		maxAge: SESSION_MAX_AGE,
	});
	return response;
}

export function clearSession(response: NextResponse): NextResponse {
	response.cookies.set({
		name: SESSION_COOKIE,
		value: "",
		httpOnly: true,
		sameSite: "lax",
		secure: cookieIsSecure(),
		path: "/",
		maxAge: 0,
	});
	return response;
}

export function authErrorResponse(error: unknown): NextResponse {
	if (error instanceof AuthError) {
		const status =
			error.code === "email_taken"
				? 409
				: error.code === "invalid_credentials"
					? 401
					: error.code === "db_unavailable"
						? 503
						: 400;
		return NextResponse.json(
			{ error: error.code, message: error.message },
			{ status },
		);
	}
	console.error("[auth] unexpected error", error);
	return NextResponse.json(
		{ error: "internal", message: "Внутренняя ошибка сервера" },
		{ status: 500 },
	);
}

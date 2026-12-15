import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken } from "@/lib/auth/token";
import { authErrorResponse, withSession } from "@/lib/auth/http";
import { AuthError, findUserByEmail } from "@/lib/auth/store";

export async function POST(req: Request) {
	try {
		const body = (await req.json().catch(() => null)) as Record<
			string,
			unknown
		> | null;
		const email =
			typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
		const password = typeof body?.password === "string" ? body.password : "";
		if (!email || !password) {
			throw new AuthError("invalid_credentials", "Введите email и пароль");
		}
		const record = await findUserByEmail(email);
		if (!record || !verifyPassword(password, record.passwordHash)) {
			throw new AuthError("invalid_credentials", "Неверный email или пароль");
		}
		const token = createSessionToken({
			userId: record.id,
			role: record.role,
			email: record.email,
		});
		return withSession(
			NextResponse.json({
				user: {
					id: record.id,
					email: record.email,
					displayName: record.displayName,
					role: record.role,
					createdAt: record.createdAt,
				},
			}),
			token,
		);
	} catch (error) {
		return authErrorResponse(error);
	}
}

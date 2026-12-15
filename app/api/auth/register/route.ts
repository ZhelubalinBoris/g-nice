import { NextResponse } from "next/server";
import { createSessionToken } from "@/lib/auth/token";
import { authErrorResponse, withSession } from "@/lib/auth/http";
import { AuthError, createUser } from "@/lib/auth/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
	try {
		const body = (await req.json().catch(() => null)) as Record<
			string,
			unknown
		> | null;
		const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
		const password = typeof body?.password === "string" ? body.password : "";
		const displayName =
			typeof body?.displayName === "string" ? body.displayName.trim() : "";
		const role = body?.role === "artist" ? "artist" : body?.role === "listener" ? "listener" : null;

		if (!EMAIL_RE.test(email)) {
			throw new AuthError("invalid_email", "Укажите корректный email");
		}
		if (password.length < 8) {
			throw new AuthError(
				"weak_password",
				"Пароль должен быть не короче 8 символов",
			);
		}
		if (displayName.length < 2 || displayName.length > 60) {
			throw new AuthError("invalid_name", "Имя — от 2 до 60 символов");
		}
		if (!role) {
			throw new AuthError(
				"invalid_role",
				"Выберите роль: слушатель или артист. Админ создаётся редакцией.",
			);
		}
		if (role === "artist" && body?.offerAccepted !== true) {
			throw new AuthError(
				"offer_required",
				"Артисту нужно принять условия оферты",
			);
		}

		const user = await createUser({ email, password, displayName, role });
		const token = createSessionToken({
			userId: user.id,
			role: user.role,
			email: user.email,
		});
		return withSession(NextResponse.json({ user }, { status: 201 }), token);
	} catch (error) {
		return authErrorResponse(error);
	}
}

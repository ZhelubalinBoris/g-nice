import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { canSubmitTrack } from "@/lib/domain.mjs";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/token";
import { authErrorResponse } from "@/lib/auth/http";
import {
	AuthError,
	createSubmission,
	findUserById,
	listSubmissions,
} from "@/lib/auth/store";

export const dynamic = "force-dynamic";

export async function GET() {
	try {
		const token = (await cookies()).get(SESSION_COOKIE)?.value;
		const session = verifySessionToken(token);
		if (!session) return NextResponse.json({ error: "auth_required" }, { status: 401 });
		const user = await findUserById(session.sub);
		if (!user) return NextResponse.json({ error: "auth_required" }, { status: 401 });
		if (user.role !== "artist" && user.role !== "admin") {
			return NextResponse.json({ error: "forbidden" }, { status: 403 });
		}
		const rows = await listSubmissions(
			user.role === "admin" ? undefined : user.id,
		);
		return NextResponse.json({ submissions: rows });
	} catch (error) {
		return authErrorResponse(error);
	}
}

export async function POST(req: Request) {
	try {
		const token = (await cookies()).get(SESSION_COOKIE)?.value;
		const session = verifySessionToken(token);
		if (!session)
			return NextResponse.json(
				{ error: "auth_required", message: "Войдите в аккаунт" },
				{ status: 401 },
			);
		const user = await findUserById(session.sub);
		if (!user)
			return NextResponse.json({ error: "auth_required" }, { status: 401 });
		if (user.role !== "artist" && user.role !== "admin") {
			return NextResponse.json(
				{
					error: "forbidden",
					message: "Отправлять треки могут только артисты",
				},
				{ status: 403 },
			);
		}
		const body = (await req.json().catch(() => null)) as Record<
			string,
			unknown
		> | null;
		const title = typeof body?.title === "string" ? body.title.trim() : "";
		const artist = typeof body?.artist === "string" ? body.artist.trim() : "";
		const genre = typeof body?.genre === "string" ? body.genre.trim() : "";
		const link = typeof body?.link === "string" ? body.link.trim() : "";
		const durationSec = Number(body?.durationSec);
		const offerAccepted = body?.offerAccepted === true;

		const check = canSubmitTrack({
			offerAccepted,
			hasFile: /^https?:\/\/\S+$/i.test(link),
			title,
			durationSec: Number.isFinite(durationSec) ? durationSec : 0,
		});
		if (!check.ok) {
			throw new AuthError(check.code ?? "invalid", check.message ?? "Проверьте поля");
		}
		if (artist.length < 2 || genre.length < 2) {
			throw new AuthError("invalid", "Укажите артиста и жанр");
		}
		const submission = await createSubmission(
			{ id: user.id, email: user.email },
			{ artist, title, genre, durationSec, link },
		);
		return NextResponse.json({ submission }, { status: 201 });
	} catch (error) {
		return authErrorResponse(error);
	}
}

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/token";
import { authErrorResponse } from "@/lib/auth/http";
import { findUserById, listUsers } from "@/lib/auth/store";

export const dynamic = "force-dynamic";

export async function GET() {
	try {
		const token = (await cookies()).get(SESSION_COOKIE)?.value;
		const session = verifySessionToken(token);
		if (!session) return NextResponse.json({ error: "auth_required" }, { status: 401 });
		const actor = await findUserById(session.sub);
		if (!actor || actor.role !== "admin") {
			return NextResponse.json({ error: "forbidden" }, { status: 403 });
		}
		const users = await listUsers();
		return NextResponse.json({ users });
	} catch (error) {
		return authErrorResponse(error);
	}
}

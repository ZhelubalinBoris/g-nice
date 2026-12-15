import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/token";
import { findUserById } from "@/lib/auth/store";

export const dynamic = "force-dynamic";

export async function GET() {
	const token = (await cookies()).get(SESSION_COOKIE)?.value;
	const session = verifySessionToken(token);
	if (!session) return NextResponse.json({ user: null });
	const record = await findUserById(session.sub);
	if (!record) return NextResponse.json({ user: null });
	return NextResponse.json({
		user: {
			id: record.id,
			email: record.email,
			displayName: record.displayName,
			role: record.role,
			createdAt: record.createdAt,
		},
	});
}

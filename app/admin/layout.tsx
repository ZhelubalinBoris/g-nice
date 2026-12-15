import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/token";
import { findUserById } from "@/lib/auth/store";
import { ROLE_LABEL } from "@/lib/auth/types";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const token = (await cookies()).get(SESSION_COOKIE)?.value;
	const session = verifySessionToken(token);
	if (!session) redirect("/login?next=/admin");

	let user = null;
	try {
		user = await findUserById(session.sub);
	} catch {
		user = null;
	}
	if (!user) redirect("/login?next=/admin");

	if (user.role !== "admin") {
		return (
			<div className="mx-auto max-w-7xl px-5 pb-16 pt-12 md:px-8 md:pt-16">
				<div className="card border-[var(--coral)]/50 p-6 md:p-9">
					<div className="mono text-[10px] uppercase tracking-[0.18em] text-[var(--coral)]">
						403 · доступ закрыт
					</div>
					<h1 className="mt-3 text-3xl font-black tracking-[-0.04em] md:text-5xl">
						Пульт только для администратора
					</h1>
					<p className="mt-4 max-w-xl text-[14px] leading-relaxed text-[var(--muted)]">
						Ваша роль — «{ROLE_LABEL[user.role]}». Управление модерацией и
						пользователями доступно только роли «Админ».
					</p>
					<div className="mt-7 flex flex-wrap gap-2">
						<Link href="/" className="btn btn-lime h-11">
							В эфир
						</Link>
						<Link href="/account" className="btn btn-ghost h-11">
							Личный кабинет
						</Link>
						<Link href="/login?next=/admin" className="btn btn-ghost h-11">
							Войти как админ
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return <>{children}</>;
}

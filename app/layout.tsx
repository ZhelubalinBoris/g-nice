import type { Metadata } from "next";
import "./globals.css";
import { GNiceProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth-client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PlayerBar } from "@/components/PlayerBar";

export const metadata: Metadata = {
	title: "G-Nice — независимое онлайн-радио",
	description:
		"G-Nice — линейный эфир, честный чарт, избранное и сервисы для свободных артистов. Рабочий прототип радио-экосистемы.",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="ru">
			<body>
				<GNiceProvider>
					<AuthProvider>
						<div
							className="pointer-events-none fixed inset-0 z-0 grain opacity-60"
							aria-hidden="true"
						/>
						<SiteHeader />
						<main className="relative z-10">{children}</main>
						<SiteFooter />
						<PlayerBar />
					</AuthProvider>
				</GNiceProvider>
			</body>
		</html>
	);
}

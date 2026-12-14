"use client";

import { useEffect } from "react";

export function HashScroll() {
	useEffect(() => {
		const scroll = () => {
			if (!window.location.hash) return;
			const id = decodeURIComponent(window.location.hash.slice(1));
			const el = document.getElementById(id);
			if (el) {
				window.setTimeout(
					() => el.scrollIntoView({ behavior: "smooth", block: "start" }),
					80,
				);
			}
		};
		scroll();
		window.addEventListener("hashchange", scroll);
		return () => window.removeEventListener("hashchange", scroll);
	}, []);

	return null;
}

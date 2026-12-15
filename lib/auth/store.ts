import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { hashPassword } from "./password";
import type { PublicUser, Role, TrackSubmission, UserRecord } from "./types";

export class AuthError extends Error {
	code: string;
	constructor(code: string, message: string) {
		super(message);
		this.code = code;
	}
}

type AuthData = { users: UserRecord[]; submissions: TrackSubmission[] };

const EMPTY_DATA: AuthData = { users: [], submissions: [] };

function dataFile(): string {
	return (
		process.env.AUTH_DATA_FILE ||
		path.join(process.cwd(), ".data", "auth.json")
	);
}

let pgPoolPromise: Promise<import("pg").Pool> | null = null;
let jsonInitPromise: Promise<void> | null = null;
let jsonQueue: Promise<unknown> = Promise.resolve();

function shouldSeedDemo(): boolean {
	if (process.env.SEED_DEMO_USERS === "true") return true;
	if (process.env.SEED_DEMO_USERS === "false") return false;
	return process.env.NODE_ENV !== "production";
}

function seedAccounts(): Array<{
	email: string;
	password: string;
	displayName: string;
	role: Role;
}> {
	const accounts: Array<{
		email: string;
		password: string;
		displayName: string;
		role: Role;
	}> = [];
	const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
	const adminPassword = process.env.ADMIN_PASSWORD;
	if (adminEmail && adminPassword && adminPassword.length >= 8) {
		accounts.push({
			email: adminEmail,
			password: adminPassword,
			displayName: process.env.ADMIN_NAME?.trim() || "Редакция G-Nice",
			role: "admin",
		});
	}
	if (shouldSeedDemo()) {
		accounts.push(
			{
				email: "admin@gnice.local",
				password: "admin12345",
				displayName: "Редакция G-Nice",
				role: "admin",
			},
			{
				email: "artist@gnice.local",
				password: "artist12345",
				displayName: "Мираж 1996",
				role: "artist",
			},
			{
				email: "listener@gnice.local",
				password: "listener12345",
				displayName: "Слушатель",
				role: "listener",
			},
		);
	}
	return accounts;
}

function publicUser(user: UserRecord): PublicUser {
	return {
		id: user.id,
		email: user.email,
		displayName: user.displayName,
		role: user.role,
		createdAt: user.createdAt,
	};
}

/* ---------------- PostgreSQL (production) ---------------- */

async function getPgPool(): Promise<import("pg").Pool> {
	if (!pgPoolPromise) {
		pgPoolPromise = (async () => {
			const { Pool } = await import("pg");
			const pool = new Pool({
				connectionString: process.env.DATABASE_URL,
				max: 5,
				ssl:
					process.env.DATABASE_SSL === "true"
						? { rejectUnauthorized: false }
						: undefined,
			});
			await pool.query(`
				CREATE TABLE IF NOT EXISTS auth_users (
					id uuid PRIMARY KEY,
					email text UNIQUE NOT NULL,
					display_name text NOT NULL,
					role text NOT NULL CHECK (role IN ('listener', 'artist', 'admin')),
					password_hash text NOT NULL,
					created_at timestamptz NOT NULL DEFAULT now()
				);
				CREATE TABLE IF NOT EXISTS auth_submissions (
					id uuid PRIMARY KEY,
					user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
					email text NOT NULL,
					artist text NOT NULL,
					title text NOT NULL,
					genre text NOT NULL,
					duration_sec integer NOT NULL,
					link text NOT NULL,
					status text NOT NULL DEFAULT 'review',
					created_at timestamptz NOT NULL DEFAULT now()
				);
			`);
			for (const acc of seedAccounts()) {
				await pool.query(
					`INSERT INTO auth_users (id, email, display_name, role, password_hash)
					 VALUES ($1, $2, $3, $4, $5)
					 ON CONFLICT (email) DO NOTHING`,
					[
						randomUUID(),
						acc.email,
						acc.displayName,
						acc.role,
						hashPassword(acc.password),
					],
				);
			}
			return pool;
		})();
	}
	return pgPoolPromise;
}

/* ---------------- JSON file (local / preview) ---------------- */

async function readJson(): Promise<AuthData> {
	try {
		const raw = await fs.readFile(dataFile(), "utf8");
		const parsed = JSON.parse(raw) as Partial<AuthData>;
		return {
			users: Array.isArray(parsed.users) ? parsed.users : [],
			submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
		};
	} catch {
		return { ...EMPTY_DATA };
	}
}

async function writeJson(data: AuthData): Promise<void> {
	const file = dataFile();
	await fs.mkdir(path.dirname(file), { recursive: true });
	const tmp = `${file}.${process.pid}.tmp`;
	await fs.writeFile(tmp, JSON.stringify(data, null, 2), {
		encoding: "utf8",
		mode: 0o600,
	});
	await fs.rename(tmp, file);
}

async function ensureJson(): Promise<void> {
	if (!jsonInitPromise) {
		jsonInitPromise = (async () => {
			const data = await readJson();
			let changed = false;
			for (const acc of seedAccounts()) {
				if (!data.users.some((u) => u.email === acc.email)) {
					data.users.push({
						id: randomUUID(),
						email: acc.email,
						displayName: acc.displayName,
						role: acc.role,
						createdAt: new Date().toISOString(),
						passwordHash: hashPassword(acc.password),
					});
					changed = true;
				}
			}
			if (changed || data.users.length === 0) await writeJson(data);
		})();
	}
	return jsonInitPromise;
}

function mutateJson<T>(
	mutator: (data: AuthData) => Promise<T> | T,
): Promise<T> {
	const run = async () => {
		await ensureJson();
		const data = await readJson();
		const result = await mutator(data);
		await writeJson(data);
		return result;
	};
	const next = jsonQueue.then(run, run);
	jsonQueue = next.catch(() => undefined);
	return next;
}

/* ---------------- Public repository API ---------------- */

function hasDatabase(): boolean {
	return Boolean(process.env.DATABASE_URL);
}

function assertDatabaseInProduction(): void {
	if (process.env.NODE_ENV === "production" && !hasDatabase()) {
		throw new AuthError(
			"db_unavailable",
			"База данных не настроена: задайте DATABASE_URL",
		);
	}
}

export async function findUserByEmail(
	emailInput: string,
): Promise<UserRecord | null> {
	const email = emailInput.trim().toLowerCase();
	assertDatabaseInProduction();
	if (hasDatabase()) {
		const pool = await getPgPool();
		const { rows } = await pool.query(
			`SELECT id, email, display_name, role, password_hash, created_at
			 FROM auth_users WHERE email = $1`,
			[email],
		);
		if (!rows[0]) return null;
		const r = rows[0];
		return {
			id: r.id,
			email: r.email,
			displayName: r.display_name,
			role: r.role,
			createdAt: new Date(r.created_at).toISOString(),
			passwordHash: r.password_hash,
		};
	}
	await ensureJson();
	const data = await readJson();
	return data.users.find((u) => u.email === email) ?? null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
	assertDatabaseInProduction();
	if (hasDatabase()) {
		const pool = await getPgPool();
		const { rows } = await pool.query(
			`SELECT id, email, display_name, role, password_hash, created_at
			 FROM auth_users WHERE id = $1`,
			[id],
		);
		if (!rows[0]) return null;
		const r = rows[0];
		return {
			id: r.id,
			email: r.email,
			displayName: r.display_name,
			role: r.role,
			createdAt: new Date(r.created_at).toISOString(),
			passwordHash: r.password_hash,
		};
	}
	await ensureJson();
	const data = await readJson();
	return data.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
	email: string;
	password: string;
	displayName: string;
	role: "listener" | "artist";
}): Promise<PublicUser> {
	assertDatabaseInProduction();
	const email = input.email.trim().toLowerCase();
	const record: UserRecord = {
		id: randomUUID(),
		email,
		displayName: input.displayName.trim(),
		role: input.role,
		createdAt: new Date().toISOString(),
		passwordHash: hashPassword(input.password),
	};
	if (hasDatabase()) {
		const pool = await getPgPool();
		try {
			await pool.query(
				`INSERT INTO auth_users (id, email, display_name, role, password_hash, created_at)
				 VALUES ($1, $2, $3, $4, $5, $6)`,
				[
					record.id,
					record.email,
					record.displayName,
					record.role,
					record.passwordHash,
					record.createdAt,
				],
			);
		} catch (e) {
			if ((e as { code?: string }).code === "23505") {
				throw new AuthError("email_taken", "Этот email уже зарегистрирован");
			}
			throw e;
		}
		return publicUser(record);
	}
	return mutateJson((data) => {
		if (data.users.some((u) => u.email === email)) {
			throw new AuthError("email_taken", "Этот email уже зарегистрирован");
		}
		data.users.push(record);
		return publicUser(record);
	});
}

export async function listUsers(): Promise<PublicUser[]> {
	assertDatabaseInProduction();
	if (hasDatabase()) {
		const pool = await getPgPool();
		const { rows } = await pool.query(
			`SELECT id, email, display_name, role, created_at
			 FROM auth_users ORDER BY created_at DESC`,
		);
		return rows.map((r) => ({
			id: r.id,
			email: r.email,
			displayName: r.display_name,
			role: r.role,
			createdAt: new Date(r.created_at).toISOString(),
		}));
	}
	await ensureJson();
	const data = await readJson();
	return data.users
		.map(publicUser)
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createSubmission(
	user: { id: string; email: string },
	input: {
		artist: string;
		title: string;
		genre: string;
		durationSec: number;
		link: string;
	},
): Promise<TrackSubmission> {
	assertDatabaseInProduction();
	const submission: TrackSubmission = {
		id: randomUUID(),
		userId: user.id,
		email: user.email,
		artist: input.artist.trim(),
		title: input.title.trim(),
		genre: input.genre.trim(),
		durationSec: Math.round(input.durationSec),
		link: input.link.trim(),
		status: "review",
		createdAt: new Date().toISOString(),
	};
	if (hasDatabase()) {
		const pool = await getPgPool();
		await pool.query(
			`INSERT INTO auth_submissions
			 (id, user_id, email, artist, title, genre, duration_sec, link, status, created_at)
			 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
			[
				submission.id,
				submission.userId,
				submission.email,
				submission.artist,
				submission.title,
				submission.genre,
				submission.durationSec,
				submission.link,
				submission.status,
				submission.createdAt,
			],
		);
		return submission;
	}
	return mutateJson((data) => {
		data.submissions.push(submission);
		return submission;
	});
}

export async function listSubmissions(
	userId?: string,
): Promise<TrackSubmission[]> {
	assertDatabaseInProduction();
	if (hasDatabase()) {
		const pool = await getPgPool();
		const { rows } = userId
			? await pool.query(
					`SELECT * FROM auth_submissions WHERE user_id = $1 ORDER BY created_at DESC`,
					[userId],
				)
			: await pool.query(
					`SELECT * FROM auth_submissions ORDER BY created_at DESC`,
				);
		return rows.map((r) => ({
			id: r.id,
			userId: r.user_id,
			email: r.email,
			artist: r.artist,
			title: r.title,
			genre: r.genre,
			durationSec: r.duration_sec,
			link: r.link,
			status: r.status,
			createdAt: new Date(r.created_at).toISOString(),
		}));
	}
	await ensureJson();
	const data = await readJson();
	const rows = userId
		? data.submissions.filter((s) => s.userId === userId)
		: data.submissions;
	return [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

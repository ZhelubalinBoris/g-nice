export type Role = "listener" | "artist" | "admin";

export type PublicUser = {
	id: string;
	email: string;
	displayName: string;
	role: Role;
	createdAt: string;
};

export type UserRecord = PublicUser & { passwordHash: string };

export type TrackSubmission = {
	id: string;
	userId: string;
	email: string;
	artist: string;
	title: string;
	genre: string;
	durationSec: number;
	link: string;
	status: "review";
	createdAt: string;
};

export const ROLE_LABEL: Record<Role, string> = {
	listener: "Слушатель",
	artist: "Артист",
	admin: "Админ",
};

export const ROLE_RIGHTS: Record<Role, string[]> = {
	listener: [
		"Слушать прямой эфир",
		"Ставить лайки после 30 секунд прослушивания",
		"Собирать личное избранное",
		"Читать журнал и чарт",
	],
	artist: [
		"Всё, что доступно слушателю",
		"Отправлять треки в ротацию",
		"Заказывать тех-анализ и услуги",
		"Предлагать статьи в журнал",
	],
	admin: [
		"Всё, что доступно артисту",
		"Пульт модерации и сетка вещания",
		"Управление статусами треков",
		"Просмотр пользователей и ролей",
	],
};

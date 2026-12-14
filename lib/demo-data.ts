export type TrackStatus =
	"review" | "probation" | "rotation" | "archive" | "rejected";

export type DemoTrack = {
	id: string;
	title: string;
	artist: string;
	genre: string;
	durationSec: number;
	likes: number;
	uniquePlays: number;
	skips: number;
	status: TrackStatus;
	trend: number;
	hue: number;
	bpm?: number;
	description?: string;
	submittedAt?: number;
	isUser?: boolean;
};

export type DemoSlot = {
	id: string;
	start: number; // minutes from 00:00
	end: number;
	title: string;
	format: string;
	trackId: string;
};

export type DemoArticle = {
	slug: string;
	title: string;
	excerpt: string;
	tag: string;
	minutes: number;
	date: string;
	hue: number;
	body: string[];
};

export const TRACKS: DemoTrack[] = [
	{
		id: "neon",
		title: "Неон",
		artist: "Мираж 1996",
		genre: "synthwave",
		durationSec: 222,
		likes: 1842,
		uniquePlays: 2210,
		skips: 148,
		status: "rotation",
		trend: 18,
		hue: 268,
		bpm: 112,
		description:
			"Ночная трасса, ретро-синты и припев, который не выходит из головы.",
	},
	{
		id: "midnight",
		title: "Полночь",
		artist: "Аня Соколова",
		genre: "dream-pop",
		durationSec: 245,
		likes: 1530,
		uniquePlays: 1980,
		skips: 176,
		status: "probation",
		trend: 11,
		hue: 332,
		bpm: 94,
		description: "Мягкий дрим-поп о городе, который засыпает только под утро.",
	},
	{
		id: "north-wind",
		title: "Северный ветер",
		artist: "Кедр",
		genre: "indie",
		durationSec: 198,
		likes: 1204,
		uniquePlays: 1740,
		skips: 203,
		status: "rotation",
		trend: 6,
		hue: 152,
		bpm: 128,
		description: "Инди-гитары, широкие припевы и воздух северных дорог.",
	},
	{
		id: "glass",
		title: "Стекло",
		artist: "Vela",
		genre: "electronic",
		durationSec: 178,
		likes: 987,
		uniquePlays: 1510,
		skips: 122,
		status: "rotation",
		trend: 14,
		hue: 190,
		bpm: 118,
		description: "Прозрачный электронный грув с ломаным ритмом и тёплым басом.",
	},
	{
		id: "quiet-hour",
		title: "Тихий час",
		artist: "Пыль",
		genre: "lo-fi",
		durationSec: 213,
		likes: 864,
		uniquePlays: 1402,
		skips: 158,
		status: "rotation",
		trend: 4,
		hue: 38,
		bpm: 82,
		description: "Lo-fi для дождливых окон и неспешных вечеров.",
	},
	{
		id: "lanterns",
		title: "Фонари",
		artist: "Мокрый Асфальт",
		genre: "post-punk",
		durationSec: 229,
		likes: 731,
		uniquePlays: 1288,
		skips: 210,
		status: "review",
		trend: 9,
		hue: 222,
		bpm: 136,
		description: "Холодные басы, гитарный звон и рассказ о городе после дождя.",
	},
	{
		id: "wave",
		title: "Волна",
		artist: "S(t)atik",
		genre: "breaks",
		durationSec: 164,
		likes: 690,
		uniquePlays: 1104,
		skips: 96,
		status: "probation",
		trend: 21,
		hue: 78,
		bpm: 132,
		description: "Ломаные биты и летнее настроение без лишних слов.",
	},
	{
		id: "echo",
		title: "Эхо",
		artist: "Летний сад",
		genre: "dream-pop",
		durationSec: 206,
		likes: 512,
		uniquePlays: 908,
		skips: 104,
		status: "rotation",
		trend: 12,
		hue: 300,
		bpm: 100,
		description:
			"Медленный дрим-поп с вокальными наслоениями и гипнотическим ритмом.",
	},
	{
		id: "signal",
		title: "Сигнал",
		artist: "Километр",
		genre: "electronic",
		durationSec: 192,
		likes: 458,
		uniquePlays: 842,
		skips: 88,
		status: "probation",
		trend: 17,
		hue: 165,
		bpm: 124,
		description:
			"Минималистичный техно-поп о поиске своего частотного диапазона.",
	},
];

export const SCHEDULE: DemoSlot[] = [
	{
		id: "s1",
		start: 0,
		end: 6 * 60,
		title: "После полуночи",
		format: "dark disco · post-punk",
		trackId: "lanterns",
	},
	{
		id: "s2",
		start: 6 * 60,
		end: 10 * 60,
		title: "Утренний дрейф",
		format: "lo-fi · dream-pop",
		trackId: "quiet-hour",
	},
	{
		id: "s3",
		start: 10 * 60,
		end: 13 * 60,
		title: "Дневная волна",
		format: "indie · guitar",
		trackId: "north-wind",
	},
	{
		id: "s4",
		start: 13 * 60,
		end: 17 * 60,
		title: "Неоновый час",
		format: "synthwave · electro",
		trackId: "neon",
	},
	{
		id: "s5",
		start: 17 * 60,
		end: 21 * 60,
		title: "Прайм-тайм",
		format: "новинки ротации",
		trackId: "glass",
	},
	{
		id: "s6",
		start: 21 * 60,
		end: 24 * 60,
		title: "Тихий город",
		format: "breaks · dream-pop",
		trackId: "echo",
	},
];

export const ARTICLES: DemoArticle[] = [
	{
		slug: "probation-rules",
		title: "Как попасть в ротацию: правила пробы",
		excerpt:
			"Пять дней гарантированных показов и порог, который считается по уникальным слушателям — разбираем механику эфира без магии.",
		tag: "Редакция",
		minutes: 6,
		date: "12 дек",
		hue: 90,
		body: [
			"Каждый трек, прошедший модерацию, начинается с пробы — пяти дней в промо-слотах эфира. В это время артист получает гарантированные показы, а платформа собирает честную статистику: уникальные прослушивания, лайки и пропуски.",
			"Балл считается по лайкам на уникальное прослушивание, а не по абсолютным числам. Поэтому трек из ночного слота не проигрывает автоматически дневному: ночные и утренние показы нормализуются.",
			"Если порог пройден — трек уходит в ротацию и участвует в чарте недели. Если нет — попадает в архив, и после доработки артист может подать его снова. Никаких платных гарантий попадания в эфир у нас нет.",
		],
	},
	{
		slug: "mirage-interview",
		title: "Мираж 1996: как «Неон» стал треком недели",
		excerpt:
			"Интервью о первом синтезаторе, ночных сетах и о том, зачем артисту собственный чат в эфире.",
		tag: "Интервью",
		minutes: 9,
		date: "11 дек",
		hue: 268,
		body: [
			"«Я собрал первый трек в комнате с выключенным светом, чтобы не видеть провода», — смеётся Мираж 1996. Его «Неон» две недели держится в верхушке чарта G-Nice и стал самым добавляемым в избранное треком месяца.",
			"В интервью артист рассказывает, как работает с синтезаторами, почему не боится выкладывать демо в открытый доступ и что для него значит честный эфир без лейблов.",
			"Следующий релиз Миража выйдет весной. До этого трек можно услышать в «Неоновом часе» каждый день с 13:00 до 17:00.",
		],
	},
	{
		slug: "mastering-mistakes",
		title: "Пять ошибок мастеринга, которые слышно в эфире",
		excerpt:
			"Перегруженные низы, клиппинг и слишком длинное интро: что показывает технический отчёт и как это исправить.",
		tag: "Технологии",
		minutes: 7,
		date: "10 дек",
		hue: 190,
		body: [
			"Эфирная компрессия не прощает перегруженные низы: бас занимает место вокала, и трек звучит тише соседей по плейлисту. В техническом отчёте G-Nice это видно сразу — доля низа выше 35% помечается как перегруз.",
			"Второй частый гость — клиппинг на мастере. True peak выше −1 dBTP срезается на эфирном лимитере, и вместо громкости мы получаем грязь. Оптимально оставлять −1…−0.3 dBTP.",
			"Третья ошибка — длина интро. В линейном эфире слушатель принимает решение за первые секунды, поэтому интро длиннее 30 секунд лучше сокращать или добавлять короткий атмосферный вход.",
			"Четвёртое — стерео-несовместимость: если сумма каналов в моно теряет больше половины громкости, трек будет проваливаться в моно-плеерах. И пятое — шумовой хвост записи: в паузах слышен гул от −40 dB и выше.",
		],
	},
	{
		slug: "night-city",
		title: "Что слушает город после полуночи",
		excerpt:
			"Собрали статистику ночных прослушиваний: dark disco, lo-fi и неожиданный рост пост-панка.",
		tag: "Исследование",
		minutes: 5,
		date: "9 дек",
		hue: 222,
		body: [
			"С полуночи до шести утра аудитория G-Nice становится тише, но слушает внимательнее: среднее время прослушивания в эти часы на 22% выше дневного.",
			"Самая быстрорастущая категория ночного слота — пост-панк: за месяц число прослушиваний выросло на 34%. Вслед за ним идут lo-fi и dream-pop.",
			"Днём картина другая: здесь правят synthwave и инди. Мы используем эти данные только для баланса сетки ротации, а не для персональных рекомендаций.",
		],
	},
	{
		slug: "releases-week",
		title: "Новые релизы недели: 12 треков",
		excerpt:
			"Свежая подборка от артистов платформы: от bedroom-pop до экспериментального брейкса.",
		tag: "Релизы",
		minutes: 4,
		date: "8 дек",
		hue: 332,
		body: [
			"На этой неделе в очередь модерации пришло 12 новых треков от независимых артистов. Среди них — дебютный EP Ани Соколовой, электронный мини-альбом Vela и несколько домашних записей из регионов.",
			"Все релизы проходят одинаковую проверку: права, качество файла, обложка и соответствие правилам платформы. После неё треки отправляются в пробу.",
			"Лучшие из них мы добавим в плейлист «Прайм-тайм» и расскажем о них в следующем выпуске ленты.",
		],
	},
];

export const AD_REQUESTS = [
	{
		id: "a1",
		brand: "Нео-кофе",
		format: "аудио-вставка 15 с",
		period: "18–24 дек",
		budget: "45 000 руб.",
		status: "new",
	},
	{
		id: "a2",
		brand: "Городская галерея",
		format: "баннер на главной",
		period: "20–31 дек",
		budget: "28 000 руб.",
		status: "approved",
	},
];

export const SERVICES = [
	{
		id: "promo",
		tag: "Площадки",
		title: "Продвижение на площадках",
		short: "VK, Яндекс Музыка, TikTok, SoundCloud и другие",
		desc: "Подбираем площадку под трек и задачу: VK, Яндекс Музыка, TikTok, SoundCloud, YouTube или другая. Всё индивидуально — стоимость и объём работ обсуждаем до старта. Качество гарантируем.",
		price: "от 30 000 руб.",
		note: "Всё индивидуально · качество гарантируем",
	},
	{
		id: "mastering",
		tag: "Звук",
		title: "Мастеринг",
		short: "Чистый звук и отчёт до и после",
		desc: "Исправляем перегруз низов, клиппинг и стерео, готовим трек к эфиру и площадкам. Две ревизии включены, отчёт до и после.",
		price: "4 000 руб.",
		note: "Две ревизии включены",
	},
	{
		id: "article",
		tag: "Журнал",
		title: "Предложить статью",
		short: "Журнал G-Nice · модерация включена",
		desc: "Публикация материала в журнале G-Nice. В стоимость входит время редакции на модерацию: проверка фактов, текста и прав на изображения.",
		price: "1 000 руб.",
		note: "Мы тратим время на модерацию — оно включено в стоимость",
	},
];

export const GENRES = [
	"all",
	"synthwave",
	"dream-pop",
	"indie",
	"electronic",
	"lo-fi",
	"post-punk",
	"breaks",
] as const;

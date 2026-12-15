# Деплой G-Nice на абсолютно голый сервер (Ubuntu 22.04 / 24.04)

Пошаговая инструкция от чистого VPS до работающего сайта с HTTPS.
Стек на сервере: **Node.js 22 + PostgreSQL + systemd + Nginx + Let's Encrypt**.
Docker не нужен. Все команды выполняются в SSH-сессии на сервере.

> Обозначения: `radio.example.com` замените на свой домен, `PASS` — на свой пароль,
> `USER` — на вашего sudo-пользователя (на многих VPS это `root` или `ubuntu`).

---

## 0. Что понадобится

- VPS с Ubuntu 22.04 или 24.04, 1 vCPU / 1 ГБ RAM минимум (рекомендуется 2 ГБ).
- Домен (например `radio.example.com`) и доступ к DNS: A-запись должна указывать на IP сервера.
- Доступ к репозиторию `https://github.com/ZhelubalinBoris/g-nice` (public; если репозиторий станет приватным — read-only PAT).
- Открытые порты 22, 80, 443.

Проверьте, что домен уже указывает на сервер (должен вернуться IP VPS):

```bash
getent hosts radio.example.com
```

---

## 1. Первый вход и базовая подготовка

```bash
ssh USER@IP_СЕРВЕРА
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ca-certificates gnupg ufw
```

Если вы вошли как `root`, `sudo` можно опустить.

Создадим отдельного системного пользователя для приложения (без login-доступа):

```bash
sudo adduser --system --group --home /opt/gnice --shell /usr/sbin/nologin gnice
```

## 2. Node.js 22 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v    # ожидается v22.x
npm -v
```

## 3. PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
```

Создаём пользователя и базу (замените `PASS` на длинный пароль, например из `openssl rand -hex 16`):

```bash
PASS="$(openssl rand -hex 16)"
echo "Сохраните пароль БД: $PASS"

sudo -u postgres psql -c "CREATE USER gnice WITH PASSWORD '$PASS';"
sudo -u postgres psql -c "CREATE DATABASE gnice OWNER gnice;"
```

Таблицы приложения (`auth_users`, `auth_submissions`) создаются автоматически при первом
обращении к авторизации. При желании их можно применить сразу из файла `db/auth.sql`.
PostgreSQL по умолчанию слушает только localhost — наружу его открывать не нужно.

## 4. Код приложения

```bash
sudo git clone https://github.com/ZhelubalinBoris/g-nice.git /opt/gnice
sudo chown -R gnice:gnice /opt/gnice
cd /opt/gnice
```

Если репозиторий закрытый, используйте токен только на чтение:

```bash
sudo git clone "https://PAT@github.com/ZhelubalinBoris/g-nice.git" /opt/gnice
```

(после клонирования токен из `.git/config` можно убрать или использовать SSH-ключ).

## 5. Файл окружения `/opt/gnice/.env`

Сгенерируйте секрет сессий и заполните `.env` (не коммитьте его):

```bash
sudo -u gnice cp .env.example .env
sudo -u gnice nano .env
```

Минимально в файле должно быть (подставьте свой пароль БД и свой будущий админский пароль):

```dotenv
DATABASE_URL=postgres://gnice:PASS@127.0.0.1:5432/gnice
DATABASE_SSL=false
SESSION_SECRET=<вывод команды: openssl rand -hex 32>
COOKIE_SECURE=true
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<длинный пароль администратора>
ADMIN_NAME=Редакция G-Nice
SEED_DEMO_USERS=false
```

Проверьте права на файл (секреты не должны быть доступны всем):

```bash
sudo chown gnice:gnice /opt/gnice/.env
sudo chmod 600 /opt/gnice/.env
```

Важно: `ADMIN_EMAIL` / `ADMIN_PASSWORD` создают администратора **только при первом
запуске**, если такого email ещё нет в базе. Задайте пароль сразу боевой.

## 6. Сборка

```bash
cd /opt/gnice
sudo -u gnice npm ci
sudo -u gnice npm run build
```

Нет `sudo -u gnice`? Тогда выполните от текущего пользователя, а затем
`sudo chown -R gnice:gnice /opt/gnice`.

На слабом сервере ограничьте память сборки:

```bash
sudo -u gnice env NODE_OPTIONS=--max-old-space-size=1024 npm run build
```

## 7. systemd-сервис

```bash
sudo cp /opt/gnice/deploy/gnice.service /etc/systemd/system/gnice.service
sudo systemctl daemon-reload
sudo systemctl enable --now gnice
sudo systemctl status gnice --no-pager
```

Проверка, что Next.js отвечает локально:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/   # 200
```

Если сервис не стартует, смотрите журнал:

```bash
sudo journalctl -u gnice -n 100 --no-pager
```

Частые причины: неверный `DATABASE_URL`, не задан `SESSION_SECRET` (нужно ≥ 32 символов)
или сборка не удалась.

## 8. Nginx

```bash
sudo apt install -y nginx
sudo cp /opt/gnice/deploy/nginx-gnice.conf /etc/nginx/sites-available/gnice
sudo sed -i 's/radio.example.com/ВАШ_ДОМЕН/g' /etc/nginx/sites-available/gnice
sudo ln -sf /etc/nginx/sites-available/gnice /etc/nginx/sites-enabled/gnice
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

Проверьте сайт по HTTP (до HTTPS):

```bash
curl -I http://ВАШ_ДОМЕН/
```

## 9. HTTPS через Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ВАШ_ДОМЕН --redirect
```

Certbot сам добавит 443 и редирект с HTTP. Проверьте автопродление:

```bash
sudo systemctl list-timers | grep certbot
sudo certbot renew --dry-run
```

## 10. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
sudo ufw status
```

Порт 3000 и 5432 наружу не открываем — они слушают только localhost.

## 11. Проверка после деплоя

1. Откройте `https://ВАШ_ДОМЕН/` — главная с эфиром и плеером.
2. Откройте `https://ВАШ_ДОМЕН/login` — войдите под `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
3. В шапке появится пункт «Пульт», откройте `https://ВАШ_ДОМЕН/admin` — видны
   пользователи и серверная очередь заявок.
4. Выйдите и зарегистрируйте слушателя — роль «Слушатель» не имеет доступа к `/admin`
   и не может отправлять треки.
5. Зарегистрируйте артиста (с галочкой оферты) — на `/artist` появится форма заявки;
   после отправки заявка видна в админском пульте.
6. Откройте `https://ВАШ_ДОМЕН/admin` без входа — произойдёт редирект на `/login?next=/admin`.
7. Выйдите из аккаунта и проверьте `/artist` — вместо формы показывается блок
   «Войдите как артист».

## 12. Обновление приложения

```bash
cd /opt/gnice
sudo git pull
sudo -u gnice npm ci
sudo -u gnice npm run build
sudo systemctl restart gnice
```

## 13. Резервные копии и логи

Бэкап базы:

```bash
sudo -u postgres pg_dump gnice | gzip > /var/backups/gnice-$(date +%F).sql.gz
```

Автобэкап можно добавить в crontab (или systemd timer). Логи приложения:

```bash
sudo journalctl -u gnice -f
```

## 14. Что делать, если что-то не работает

| Симптом | Что проверить |
|---|---|
| 502 Bad Gateway от Nginx | `systemctl status gnice`, `journalctl -u gnice -n 100`; сервис должен слушать `127.0.0.1:3000` |
| Приложение не стартует после сборки | `NODE_ENV=production` требует `DATABASE_URL` и `SESSION_SECRET` ≥ 32 символов |
| Вход не срабатывает, cookie не сохраняется | `COOKIE_SECURE=true` работает только по HTTPS; убедитесь, что сайт открыт по `https://` |
| Регистрация отвечает 503 | неверный `DATABASE_URL` или PostgreSQL остановлен: `systemctl status postgresql` |
| Админ не создался | пользователь с `ADMIN_EMAIL` уже есть в базе или env не загружен (проверьте `/opt/gnice/.env` и `journalctl`) |
| Certbot не выдаёт сертификат | A-запись домена ещё не обновилась, либо закрыт порт 80: `ufw status` |

После изменения `.env` перезапустите сервис: `sudo systemctl restart gnice`.

---

## Примечание про старую статическую версию

Ранее в репозитории была статическая сборка в `docs/` для GitHub Pages. Она не поддерживает
серверную авторизацию и роли, поэтому для этой версии используется обычный Next.js-сервер.
Docker/Compose не требуются; если позже понадобится контейнеризация — приложение запускается
командой `npm run start -- -p 3000` и читает те же переменные окружения из `.env`.

# Google Workspace User Lifecycle Automation (GAM7 + Apps Script)

Автоматизация процессов онбординга и оффбординга сотрудников в Google Workspace / Cloud Identity без ручных операций в Admin Console.

## Архитектура решения
* **`scripts/lifecycle_sync.sh`** — пакетная обработка CSV-выгрузок HR через GAM7: создание учётных записей, распределение по OU (`/Employees`, `/Offboarded`), добавление в Security Groups (`RBAC`), отзыв OAuth-токенов (`deprovision`), завершение активных сессий (`signout`) и блокировка аккаунта.
* **`scripts/apps_script_lifecycle.js`** — интеграция с Google Sheets через Admin SDK Directory API для управления жизненным циклом пользователей из HR-таблицы.
* **`scripts/hr_feed.csv`** — шаблон входной CSV-выгрузки.
* **`docs/`** — обезличенные скриншоты выполнения и журналов аудита (`Admin Audit Log`).

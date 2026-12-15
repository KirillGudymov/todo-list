# Журнал изменений ToDo List

Срез на 14 декабря 2026 года для [#59](https://github.com/KirillGudymov/todo-list/issues/59). Контрольная версия develop — [021f9f6](https://github.com/KirillGudymov/todo-list/commit/021f9f6a1390485d42272664a28bc12e105a2c68). Работы сгруппированы по целям [устава](01_charter.md). Даты отражают историю Git. Открытые PR приведены отдельно от принятых изменений.

## Спринт 1. Инициация и инфраструктура

| Дата | Результат | Подтверждение |
|---|---|---|
| 15–17 ноября | Команда подготовила шаблоны, план управления и каркас FastAPI. | [#7](https://github.com/KirillGudymov/todo-list/pull/7), [#16](https://github.com/KirillGudymov/todo-list/pull/16), [#17](https://github.com/KirillGudymov/todo-list/pull/17) |
| 18 ноября | Зафиксированы пользовательские истории, схема данных, модели MySQL и первые операции с задачами. | [#22](https://github.com/KirillGudymov/todo-list/pull/22), [#23](https://github.com/KirillGudymov/todo-list/pull/23), [#24](https://github.com/KirillGudymov/todo-list/pull/24), [#25](https://github.com/KirillGudymov/todo-list/pull/25) |
| 18 ноября | Подготовлены PERT, распределение ответственности и качественная оценка рисков. | [#26](https://github.com/KirillGudymov/todo-list/pull/26), [#28](https://github.com/KirillGudymov/todo-list/pull/28), [#30](https://github.com/KirillGudymov/todo-list/pull/30) |
| 20–22 ноября | Добавлены React, прототипы, план тестирования и матрица заинтересованных лиц. | [#31](https://github.com/KirillGudymov/todo-list/pull/31), [#32](https://github.com/KirillGudymov/todo-list/pull/32), [#33](https://github.com/KirillGudymov/todo-list/pull/33), [#34](https://github.com/KirillGudymov/todo-list/pull/34) |
| 22 ноября | Добавлены Dockerfile сервера, Compose и авторизация через JWT. | [#35](https://github.com/KirillGudymov/todo-list/pull/35), [#36](https://github.com/KirillGudymov/todo-list/pull/36), [#37](https://github.com/KirillGudymov/todo-list/pull/37) |

## Спринт 2. Разработка MVP

| Дата | Результат | Подтверждение |
|---|---|---|
| 8–9 декабря | Добавлены сборка frontend в Docker, вход, защищённые маршруты, профиль и раздел отчёта о сроках. | [#47](https://github.com/KirillGudymov/todo-list/pull/47), [#48](https://github.com/KirillGudymov/todo-list/pull/48), [#49](https://github.com/KirillGudymov/todo-list/pull/49), [#50](https://github.com/KirillGudymov/todo-list/pull/50) |
| 13 декабря | Добавлены миграции Alembic и первые проверки API через pytest. | [#51](https://github.com/KirillGudymov/todo-list/pull/51), [#53](https://github.com/KirillGudymov/todo-list/pull/53) |
| 14 декабря | В интерфейсе появился список задач. API связал задачи и категории с пользователем. | [#54](https://github.com/KirillGudymov/todo-list/pull/54), [#52](https://github.com/KirillGudymov/todo-list/pull/52) |

### Что произошло с формой 14 декабря

[#55](https://github.com/KirillGudymov/todo-list/pull/55) добавил форму в ветку feature/task-list. В истории [#56](https://github.com/KirillGudymov/todo-list/pull/56) коммит 3c1958c отменил добавление формы до включения в develop. Деревья файлов у 1675b72 и 6f4d53b совпадают. Причина отката в описании PR не указана. Для приёмки [#44](https://github.com/KirillGudymov/todo-list/issues/44) нужно проверить форму в самой ветке develop.

## Спринт 3. Тестирование и сдача, в работе

14 декабря в develop вошёл [#74](https://github.com/KirillGudymov/todo-list/pull/74) по [#57](https://github.com/KirillGudymov/todo-list/issues/57). Профиль, задачи и категории используют общую проверку JWT. Проверены ограничения доступа для двух пользователей. [Протокол](13_jwt_verification.md) отдельно отмечает ограничение TC-29 по чтению задачи по ID.

### Открытые изменения на момент проверки

| PR и версия | Что проверено | Что осталось |
|---|---|---|
| [#75](https://github.com/KirillGudymov/todo-list/pull/75) · 282bed3 | При сборе тестов произошёл разрыв соединения с MySQL. При отдельном запуске на SQLite прошли 4 теста, ещё 3 получили 401 вместо 201. Параметр категории принимает одно значение. | Убрать ранний импорт приложения, авторизовать тестовые запросы, проверить выбор нескольких категорий по US-09. |
| [#76](https://github.com/KirillGudymov/todo-list/pull/76) · 3b29ddf | С текущим develop прошли 6 тестов. Новые проверки охватывают внешний ключ, удаление категории и повторное подключение. Они заменили три прежних теста API. | Сохранить оба набора проверок. Использовать временный каталог pytest вместо удаления файла с фиксированным именем. |
| [#77](https://github.com/KirillGudymov/todo-list/pull/77) · bffe7e2 | Получено одобрение. [Две проверки CI](https://github.com/KirillGudymov/todo-list/actions/runs/49305524563) прошли за 26 секунд. Локально с текущим develop прошли 6 тестов. | Слияние ожидается. В этом запуске frontend прошёл сборку. Vitest ожидает [#71](https://github.com/KirillGudymov/todo-list/issues/71). |
| [#78](https://github.com/KirillGudymov/todo-list/pull/78) · c7276bd | Исправлен расчёт критического пути. Прогноз 22 дня, отклонение от 18,6 составляет 3,4 дня. | Заменить «текущая дата» конкретной датой. Показать, как учтены резервы задач 5 и 8 и проектный резерв. |

При пробном объединении веток [#75](https://github.com/KirillGudymov/todo-list/pull/75) и [#76](https://github.com/KirillGudymov/todo-list/pull/76) обнаружен конфликт в backend/tests/test_tasks.py. До совместного прогона результаты отдельных веток нельзя складывать. Меры реагирования приведены в [реестре рисков](03_risks.md).

## Сверка Kanban

На момент сверки [доска](https://github.com/users/KirillGudymov/projects/1) по [Sprint 3](https://github.com/KirillGudymov/todo-list/milestone/3) содержала 23 карточки с учётом PR. В Todo было 18, в In Progress — 2, в Review — 0, в Done — 3. Из них 20 карточек относятся к Issues. Ниже зафиксированы расхождения, статусы вручную не менялись.

| Карточки | На доске | Что сверить |
|---|---|---|
| [#57](https://github.com/KirillGudymov/todo-list/issues/57) | In Progress | [#74](https://github.com/KirillGudymov/todo-list/pull/74) уже в develop. Проверить критерии приёмки и закрыть задачу после подтверждения. |
| [#58](https://github.com/KirillGudymov/todo-list/issues/58) | In Progress | [#77](https://github.com/KirillGudymov/todo-list/pull/77) одобрен. Отразить этап ревью до слияния. |
| [#62](https://github.com/KirillGudymov/todo-list/issues/62), [#63](https://github.com/KirillGudymov/todo-list/issues/63), [#64](https://github.com/KirillGudymov/todo-list/issues/64) | Todo | По всем трём PR запрошены изменения. Уточнить состояние доработок и назначить повторную проверку. |
| [#39](https://github.com/KirillGudymov/todo-list/issues/39), [#44](https://github.com/KirillGudymov/todo-list/issues/44), [#45](https://github.com/KirillGudymov/todo-list/issues/45) | Done | Повторно проверить форму после отката, удаление категории и достаточность тестов API. |

## Ретроспектива Sprint 3

**Подготовка к обсуждению.** Встреча и решения команды пока не подтверждены.

Две проверки оказались особенно полезны. Сравнение файлов в develop выявило отсутствие формы при закрытой карточке. Запуск тестов на версии после интеграции выявил ошибки авторизации, хотя проверка PR в GitHub прошла. Перед сдачей стоит проверять пользовательский сценарий на итоговой версии и записывать номер коммита.

### Вопросы команде

1. **Кирилл и Вика.** Почему форму отменили и кто подтвердит создание и редактирование задачи в develop перед закрытием карточки?
2. **Катя и Вика.** Как передавать несколько категорий и какой пример запроса и ответа использовать для общей проверки?
3. **Катя и Кирилл.** Как разделить тесты БД и API между файлами, чтобы при объединении сохранить все сценарии?
4. **Самад и Кирилл.** Как после [#71](https://github.com/KirillGudymov/todo-list/issues/71) показать в CI, сколько тестов интерфейса реально выполнилось?
5. **Вся команда.** Какие работы ещё влияют на критический путь, сколько резерва осталось и что переносим при нехватке времени?

### Протокол для заполнения после обсуждения

Записать дату, участников и ссылку на обсуждение. На каждое принятое решение добавить строку.

| Решение | Ответственный | Срок | Как проверить | Issue или PR |
|---|---|---|---|---|
| Ожидает обсуждения | — | — | — | — |

## Срез после интеграции 16 декабря 2026 года

- [#75](https://github.com/KirillGudymov/todo-list/pull/75), [#76](https://github.com/KirillGudymov/todo-list/pull/76) и [#78](https://github.com/KirillGudymov/todo-list/pull/78) вошли в develop. Фильтры принимают повторяемый параметр category_id. Проверки целостности БД вынесены в отдельный модуль.
- [#89](https://github.com/KirillGudymov/todo-list/pull/89) добавил удаление категорий с сохранением задач и миграцию уникальности. [#86](https://github.com/KirillGudymov/todo-list/pull/86) вернул форму задач и подключил категории и фильтры.
- После [#83](https://github.com/KirillGudymov/todo-list/pull/83) CI запускает Vitest вместе со сборкой React и pytest. [Проверки develop](https://github.com/KirillGudymov/todo-list/actions/runs/49623403705) прошли.
- [#87](https://github.com/KirillGudymov/todo-list/pull/87) и [#88](https://github.com/KirillGudymov/todo-list/pull/88) обновили [протокол проверок](12_test_results.md) и описание архитектуры. В протоколе 29 Passed и 1 Blocked. Для TC-29 нет отдельной операции чтения по ID. Изоляция списка и запрет изменения чужой задачи подтверждены.
- Вопросы ретроспективы готовы к обсуждению. Решения команды в протокол пока не внесены.

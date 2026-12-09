# Аудит текущего allergy pipeline и целевая модель — 2026-12-09

Ветка: `audit-confirm-127-recipes`  
Основание: чтение текущих функций в `index.html` на 2026-12-09.  
Это аудит и проект решения; runtime-логика этим документом не меняется.

## 1. Текущий поток

Ключевые функции:
- `getDishAllergenAssessment(dish, person)`
- `adaptDishForPerson(dish, person)`
- `validateAdaptedDishForPerson(dish, person)`
- `getDishesForPerson(dishes, person)`
- `isDishCompatibleWithPerson(dish, person)`
- `getFamilyCompatibleDishes(dishes)`

Сейчас:
1. Если у человека нет аллергий и непереносимостей, оценка сразу возвращает `clear`.
2. Если ограничения есть, проверяется список ингредиентов и связанные продукты.
3. Непереносимость блокирует прямое совпадение; при отсутствии совпадения всё равно требуется `ingredientDataStatus === verified` и `recipeStatus === verified`.
4. Для аллергии прямое совпадение ингредиента допускает адаптацию только при `allergenStatus === verified` и наличии отдельного правила, привязанного к ID блюда.
5. Если прямого совпадения в ингредиентах нет, но аллерген указан в тегах/кандидатах либо `allergenStatus !== verified`, блюдо блокируется.
6. Персональная подборка вызывает адаптацию, а затем фильтрует dislikes.
7. Общая семейная совместимость принимает только `clear`; состояние `adaptable` не является допустимым общим вариантом.

## 2. Выявленные ограничения

### A. Слишком жёсткая зависимость от общего статуса

`allergenStatus === verified` используется как универсальный пропуск, хотя он не объясняет, какой именно ингредиент и какая часть состава проверены. В результате даже карточка с прозрачным списком простых ингредиентов и без совпадения по конкретному аллергену блокируется для аллергика из-за статуса карточки в целом.

Это объясняет, почему source-checked записи 127–129 не появляются в меню человека с аллергией. Текущая блокировка консервативна, но не даёт алгоритму различать:
- известный аллерген в конкретном ингредиенте;
- неизвестный состав составного продукта;
- неполный список ингредиентов;
- отсутствие совпадения по полному и проверенному составу;
- возможные следы/перекрёстный контакт, которые рецепт сам по себе подтвердить не может.

### B. Правила адаптации привязаны к ID

Замены заданы в `allergenAdaptationRules[dish.id][allergen]`. Это не масштабируется на каталог: одно и то же молоко/масло/сыр встречается в десятках рецептов, но для каждого ID требуется отдельная запись. При этом правило не содержит полноценной новой версии рецепта с проверенными количеством, выходом и КБЖУ.

### C. Адаптация запускается до фильтра dislikes

`getDishesForPerson` сначала вызывает `adaptDishForPerson`, а затем проверяет dislikes. Требуемый продуктовый порядок проще и предсказуемее: сначала исключить блюда, содержащие нелюбимые ингредиенты, затем оценивать аллергии/непереносимости и возможные адаптации. Это также не позволит тратить адаптационные правила на блюдо, которое человек всё равно не хочет есть.

### D. Общая семейная подборка не рассматривает адаптируемый общий вариант

`isDishCompatibleWithPerson` и `getFamilyCompatibleDishes` требуют `clear`. Блюдо, которое можно корректно адаптировать без нарушения ограничений всех участников, не рассматривается как общая основа на этом уровне. Это может увеличивать число раздельных блюд. Нужна отдельная оценка общего базового блюда и индивидуальных add-ons, а не ослабление аллергического фильтра.

### E. Смешаны разные уровни достоверности

`recipeStatus`, `ingredientDataStatus`, `allergenStatus` и `nutritionStatus` уже существуют отдельно, но runtime использует статусы как бинарный допуск. Отдельно не представлены:
- полнота состава (включая составные продукты);
- доказательная база по каждому аллергену;
- проверка маркировки конкретного продукта;
- неопределённость перекрёстного контакта;
- статус именно адаптированной версии;
- кулинарная проверка и перерасчёт питания после замены.

## 3. Целевая модель — не «считать неизвестное безопасным»

Нужно уйти от единственного общего флага к проверке по каждому ингредиенту и каждому выбранному ограничению.

Для каждого ингредиента/продукта хранить:
- нормализованное название и идентификатор;
- точное количество, единицу и состояние;
- тип: цельный продукт или составной/упакованный продукт;
- известный аллергенный профиль;
- источник/основание профиля;
- требуется ли проверка этикетки;
- статус этикетки: не требуется / ожидается / проверена;
- предупреждение о возможных следах, если оно известно;
- опциональность и условия включения.

Для каждого ограничения участника результат должен быть одним из:
- `contains` — найден прямой конфликт;
- `may_contain` — конфликт указан на этикетке/источнике или возможен по документированному предупреждению;
- `unknown` — состав ингредиента/продукта не установлен или неполон;
- `no_known_match` — в полном известном составе совпадений нет; это не медицинская гарантия и не утверждение об отсутствии следов.

## 4. Правила допуска и адаптации

1. Сначала применить likes/dislikes на уровне ингредиентов. Dislike исключает блюдо независимо от названия и не должен обходиться адаптацией аллергена.
2. Затем проверить аллергии. Аллергия имеет приоритет над лайками, бюджетом и общим семейным меню.
3. Если есть прямой аллергенный ингредиент, можно предложить адаптацию только когда:
   - известен полный состав блюда;
   - все конфликтующие ингредиенты перечислены и удаляются;
   - все заменители проверены против всех аллергий и непереносимостей человека;
   - замена технологически выполнима и имеет точное количество;
   - после замены пересчитаны выход и КБЖУ;
   - составные продукты с неизвестной этикеткой заменены на прозрачные ингредиенты либо остаются причиной блокировки.
4. Адаптация создаёт отдельную версию рецепта; исходная карточка не мутирует. Версия получает собственные состав, количества, шаги, аллергены, питание и статус.
5. Если состав неполон, нельзя считать блюдо подходящим на основании того, что аллерген не найден в коротком списке. Предложить другой полноценный рецепт.
6. Если указано `may_contain`, это не снимается удалением ингредиента из рецепта. Для человека с соответствующей аллергией такой вариант не предлагать как безопасный.
7. Если cross-contact неизвестен, показывать честное ограничение. Нельзя обещать медицинскую безопасность; пользователь должен сверять упаковку и условия приготовления. Для тяжёлой аллергии неизвестные следы остаются отдельным риском.
8. Непереносимость проверять отдельно от аллергии; не смешивать эти категории и их предупреждения.

## 5. Раздельные статусы

Предлагаемая структура (названия предварительные; не внедрять до миграционного аудита):
- `recipeCompleteness`: `complete` / `incomplete`
- `recipeSourceStatus`: `source_checked` / `editorial_only` / `unconfirmed`
- `ingredientDataStatus`: `verified` / `partially_verified` / `needs_review`
- `allergenEvidence`: per-ingredient/per-allergen evidence, а не только один общий флаг
- `labelStatus`: `not_required` / `pending` / `verified`
- `nutritionStatus`: `calculated_estimate` / `source_published_estimate` / `needs_review`
- `culinaryTestStatus`: `not_tested` / `test_passed` / `needs_adjustment`
- `adaptationStatus`: статус конкретной производной версии, а не всего исходного блюда.

Не мигрировать старые статусы массово без подтверждённого соответствия. Старые поля можно временно поддерживать для обратной совместимости.

## 6. Семейная логика

- Сначала найти общую основу, которая проходит ограничения каждого участника.
- Индивидуальные add-ons разрешены только после отдельной проверки состава каждого add-on для назначенного человека.
- Если общая основа не подходит, формировать полноценные персональные альтернативы, а не пустые приёмы пищи.
- Не удалять аллерген из общей основы ради одного человека, если замена не образует корректный рецепт для всех.
- Персональные порции, shopping list и КБЖУ должны учитывать именно адаптированную версию.

## 7. Обязательные регрессионные тесты

| Сценарий | Ожидаемый результат |
|---|---|
| Аллергия на орехи, орехи прямо в ингредиентах | Исходный вариант исключён; допустима только полностью проверенная версия без орехов или другое блюдо |
| Орехи в заправке/соусе | Конфликт обнаруживается по ингредиенту, даже если его нет в названии |
| Неизвестный состав соуса/приправы | Блокировка до замены на прозрачный состав или проверки этикетки |
| Упаковка содержит «может содержать орехи» | Не предлагать аллергическому профилю |
| Молочная аллергия и dislike курицы | Куриные блюда исключаются по dislike до попытки молочной адаптации |
| Один любит курицу, другой её не ест | Общая безкуриная основа или полноценные индивидуальные блюда |
| Две разные аллергии в семье | Каждая версия проверяется по всем ограничениям конкретного человека |
| Участник имеет несколько аллергий | Замена проверяется против полного набора аллергий, не только исходного аллергена |
| Неполная карточка | Не объявляется подходящей из-за отсутствия совпадения в известных ингредиентах |
| Адаптация без молока | Пересчитаны количества, выход, КБЖУ и покупки |
| Компоненты и add-ons | Аллергены и ингредиенты компонентов наследуются в итоговый состав без двойного учёта |
| Нет подходящего общего блюда | Подобрать полноценные персональные альтернативы, не оставлять пустой приём пищи |

## 8. Решение

Не ослаблять текущий gate простой заменой `allergenStatus !== verified` на разрешение. Это создало бы ложное ощущение безопасности.

Следующий инженерный шаг:
1. Составить инвентаризацию всех мест, где вызываются `isDishCompatibleWithPerson`, `getDishAllergenAssessment` и `getDishesForPerson`.
2. Согласовать новую модель данных с текущими ingredient/product records и семейными композициями.
3. Реализовать pure-функции оценки и адаптации отдельно от UI.
4. Добавить тесты на каждый сценарий из раздела 7.
5. Только после этого подключить новый pipeline к генератору меню.

До завершения этих шагов не менять production и не объявлять source-checked карточки безопасными для аллергиков.


## 9. Дополнительная проверка генератора — супы и порядок фильтрации

При трассировке `generatePlan()` обнаружены два конкретных места, которые следует включить в реализацию:

### Персональный fallback для супов отсутствует

- `soupCandidates` формируются только из `homeFamilyCompatible`.
- `homeFamilyCompatible` требует, чтобы обычный суп прошёл `isDishCompatibleWithPerson()` для каждого участника одновременно.
- Ветка индивидуального подбора супа для каждого взрослого не обнаружена.
- Поэтому суп, который может подойти одному человеку или иметь допустимую персональную адаптацию, отбрасывается на этапе общего пула. Планировщик просто пишет, что суп не удалось включить.

Исправление: формировать отдельный список супов для каждого участника через тот же проверяемый pipeline, что используется для персональных основных блюд. Если есть общая версия, подходящая всем, сохранять общий batch; если нет — разрешать персональные первые блюда. Закупки должны учитывать каждую версию и не дублировать общую основу.

### Порядок dislikes уже исправлен — повторно менять его не нужно

**Корректировка аудита после повторного чтения текущего runtime:** предыдущая формулировка была неверной. В актуальном `index.html` функция `getDishesForPerson()` уже сначала выполняет `filter(dish => !dishContainsDislikedIngredient(dish, person))`, затем вызывает `adaptDishForPerson()`. Это соответствует требуемому порядку: нелюбимый исходный ингредиент исключает блюдо до аллергенной адаптации.

В целевой реализации нужно сохранить это поведение и покрыть его регрессионным тестом. Не следует повторно переписывать этот участок без необходимости.

### Общие блюда и персональные fallback

В основных приёмах пищи персональный fallback существует, но он запускается только в некоторых ветках генератора. При реализации нового pipeline необходимо тестировать отдельно:
- общий завтрак с одинаковыми предпочтениями;
- общий завтрак с конфликтом dislikes;
- семейное блюдо с общей основой и add-ons;
- персональные ужины;
- домашний обед с общим супом и вторым;
- домашний обед с персональными супами и/или вторыми;
- ланч-бокс каждого участника.

Нельзя считать наличие `getDishesForPerson()` само по себе доказательством, что персональный fallback реализован для каждого типа приёма пищи.


## 10. Runtime change applied — preference order

Commit `bc7472303a838b6b3beff919b599f65c2d3713df` changes `getDishesForPerson()` to:

1. filter out the original dish when any disliked ingredient is present;
2. only then run `adaptDishForPerson()` for allergy/intolerance assessment and explicit adaptations.

This prevents a disliked ingredient from being silently removed by an allergy adaptation and the resulting dish being offered anyway.

Verification performed against the exact updated source:
- full inline application script compiled successfully with JavaScript syntax checking;
- regression scenario: a recipe containing chicken is excluded for a person who dislikes chicken, even when a mocked adaptation would remove chicken;
- control scenario: a recipe without the disliked ingredient remains available.

This is a narrow, verified change. It does not yet resolve the global allergen-status gate or the missing personal soup fallback.

## 11. Source-checked cards: direct restrictions vs unresolved components

The four source-checked records were inspected at ingredient level:

- ID127 includes celery directly and vegetable broth as a composite product.
- ID128 includes fish directly and canned white beans; fish-allergic users must be blocked. Packaging/label checks remain relevant for canned ingredients.
- ID129 includes vegetable broth as a composite product. Its allergen candidate metadata currently lists celery, which must be checked against the exact source ingredients and any selected broth.
- ID130 includes celery and wheat-based pasta directly; egg may depend on the pasta formulation. Its low-sodium broth type is not specified.

These records must not become allergy-eligible merely because the requested allergen is absent from the visible ingredient names. The source list can establish recipe-level ingredients, but it cannot establish the label or cross-contact status of an unspecified packaged broth, pasta, canned food or seasoning. The next implementation should return a precise component-level reason and only permit an adapted/eligible version after the relevant component has an explicit known identity and reviewed label evidence (or has been replaced by a separately specified, fully checked ingredient).


## 12. Runtime change applied — personal soup fallback

Commit `4544a1eff2635af3c50b2ac6394a9ddf79af07d0` adds a per-adult soup schedule for home lunches when no shared soup can be selected:

- The existing shared soup schedule remains first choice.
- If there is no shared soup on that day, the planner uses each adult's own kitchen-compatible, dislike-filtered and restriction-assessed soup pool.
- Personal soup schedules reuse the configured soup frequency and batch length.
- Shopping quantities are added once per person/batch; the displayed card is one serving for that adult.
- Family-composition soups are excluded from this fallback for now because their base/add-on shopping and serving calculations need a separate explicit implementation.

Verification against the updated source:
- the complete inline application script compiles successfully;
- the extracted `buildSoupSchedule()` preserves the configured 3-day schedule for the current 2–3-times-per-week setting;
- a two-person fixture with different available soups creates separate schedules and returns a soup option for each person.

Limitations: this is source-level/function-level verification, not a manual Telegram UI test. It does not guarantee a soup is found if that person's compatible catalog is empty. It also does not relax the current allergen evidence gate; unknown recipe or packaged-product evidence remains blocking.

## 13. Runtime correction — unresolved linked products now block restricted profiles

The first regression suite had encoded an unsafe behavior: a linked composite product with unknown allergen evidence or an unverified exact label returned `review_required`. Since `adaptDishForPerson()` accepts every non-blocked assessment, that meant the recipe could still enter the person's menu with a warning.

Commit `120ac86b37d0e57e0bcc320f5a1429238fbc0096` changes the rule:

- Any conflict returned by `getLinkedProductRestrictionConflict()` is now a hard block for a profile with the relevant allergy or intolerance.
- This includes a known allergen, a may-contain declaration, unknown allergen evidence, an unverified package label, an unverified label for an intolerance profile, and an unresolved linked-product identity.
- The recipe-level `ingredient_list_checked_label_check_required` status remains a visible `review_required` warning when no specific linked-product conflict is found. It is not silently converted to `clear` and is not a medical safety guarantee.
- The engine fails closed on unexpected linked-product conflict reasons too.

The regression suite in `tests/allergen-engine.test.js` now contains 13 scenarios, including explicit checks for unknown product evidence, unverified labels, unresolved product identity, and intolerance label review. The exact current `allergen-engine.js` source was executed in an isolated JavaScript test harness: **13/13 scenarios passed**.

A GitHub Actions workflow was added at `.github/workflows/allergen-engine-tests.yml` to run `node --test tests/*.test.js` on pushes and pull requests to this branch. The first run passed on the workflow-addition commit, and run **#13** on commit `8a56ea35d47fd6f28233e36b63192ff3756d9bf6` also completed successfully after the fail-closed correction and updated regression tests. The latter run confirms the Node test suite passed. This is not a manual Telegram/iPhone test.

This correction changes `allergen-engine.js`, the regression tests, and test workflow only. It does not change `index.html`, Production, or the Telegram deployment.


## 14. Runtime correction — adapt first, then check remaining linked products

A second ordering defect was confirmed: the engine checked linked composite products on the original recipe before applying a recipe-specific adaptation. This prevented an explicit rule from removing an allergenic/unknown dressing or sauce, even when the entire linked ingredient was removed from the final dish.

The engine now:
1. identifies direct allergen ingredients and applies only explicit recipe-specific removal/replacement rules;
2. evaluates linked product conflicts against the evolving adapted ingredient list;
3. permits a linked component to be removed only when the exact component is covered by that recipe's explicit rule;
4. checks for any additional linked-product conflicts after each removal;
5. rechecks all allergies and intolerances against the final adapted ingredient list and linked products, including any replacement ingredients.

No unknown component is guessed safe or automatically replaced. If the explicit rule does not remove the unresolved component, or another unresolved component remains, the dish is blocked.

A separate preference bug was also closed: `getDishesForPerson()` now checks dislikes both before and after adaptation. A replacement ingredient cannot silently introduce something the person has marked as disliked.

Regression coverage now includes **17 allergen-engine tests** and **3 preference-filter tests**. The exact test files were executed in an isolated harness against the current fetched source: **20/20 passed**. The full inline application script also passed JavaScript syntax compilation. GitHub Actions run #13 completed successfully for the updated test suite.

These changes remain confined to `audit-confirm-127-recipes`. They do not alter Production or the `main` branch. No manual Telegram UI test has been performed.

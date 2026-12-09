# Runtime-каталог рецептов: инвентаризация на 2026-12-09

Ветка: `audit-confirm-127-recipes`  
Источник данных: `index.html`, массив `allDishes`.  
Blob SHA проверенного файла: `f25012ead448f5979b8a1bbb8a32dc0147779309`.  
Это структурная инвентаризация, не подтверждение корректности рецептур.

## Сводка

- Всего записей: **129**.
- По типу: `breakfast` — 32; `lunch` — 11; `dinner` — 56; `soup` — 30.
- По категории: `missing` — 114; `salad` — 10; `snack` — 5.
- `recipeStatus`: `needs_review` — 115; `verified` — 1; `editorial_draft` — 10; `source_checked_test` — 3.
- `allergenStatus`: `needs_review` — 125; `verified` — 1; `ingredient_list_checked_label_check_required` — 3.
- `ingredientDataStatus`: `candidate_needs_review` — 123; `verified` — 1; `missing` — 2; `source_quantities_with_volume_measures` — 3.
- `nutritionStatus`: `estimated` — 126; `source_published_estimate` — 3.
- Без шагов приготовления: **125**.
- Без числа порций: **76**.
- Без времени: **78**.
- Без источника: **84**.
- Хотя бы один ингредиент без числового количества: **93**.
- ID 117 и 118 отсутствуют; это отмечено как пробел нумерации, не как доказательство потери записей.

## Интерпретация

1. Только одна запись имеет `recipeStatus: verified` и одна — `allergenStatus: verified`. Это не означает, что все остальные рецепты непригодны, но текущие метаданные не дают основания считать их проверенными.
2. У трёх новых карточек 127–129 есть опубликованные источники и отдельные ограничения, зафиксированные в batch-1 audit. Их статусы намеренно не повышены до `verified`.
3. Отсутствие шагов, порций или количества нельзя исправлять догадкой. Для каждой карточки нужно установить конкретную версию рецепта либо оставить её вне планировщика.
4. Счётчики отражают наличие/отсутствие полей, а не качество содержимого: заполненное поле может всё ещё содержать сомнительную величину или неподходящую версию.
5. Эта матрица покрывает только runtime-массив. Редакторские документы, семейные композиции, компоненты и отдельные источники нужно сопоставить на следующем шаге, не считая их автоматически самостоятельными блюдами.

## Полная матрица runtime-записей

| ID | Тип | Название | Статус рецепта | Статус аллергенов | Есть ингредиенты без количества | Есть шаги | Порции | Источник |
|---:|---|---|---|---|---|---|---:|---|
| 1 | breakfast | Овсянка с ягодами | needs_review | needs_review | нет | нет | 1 | да |
| 2 | breakfast | Омлет с сыром | needs_review | needs_review | да | нет | 1 | да |
| 3 | lunch | Куриная грудка с гречкой | needs_review | needs_review | нет | нет | 3 | да |
| 4 | dinner | Лосось с овощами | needs_review | needs_review | нет | нет | 1 | да |
| 5 | lunch | Тофу с рисом и кукурузой | needs_review | needs_review | да | нет | — | да |
| 6 | dinner | Индейка в сливочном соусе | needs_review | needs_review | да | нет | 4 | да |
| 7 | lunch | Греческий салат | needs_review | needs_review | нет | нет | 3 | да |
| 8 | soup | Суп-пюре из тыквы | needs_review | needs_review | нет | нет | 4 | да |
| 9 | dinner | Стейк из говядины | needs_review | needs_review | да | нет | 2 | да |
| 10 | breakfast | Сырники со сметаной | needs_review | needs_review | нет | нет | 1 | да |
| 11 | dinner | Креветки с рисом | needs_review | needs_review | нет | нет | 1 | да |
| 12 | lunch | Фалафель с хумусом | needs_review | needs_review | нет | нет | — | да |
| 13 | dinner | Запеченная курица с овощами | needs_review | needs_review | нет | нет | 4 | да |
| 14 | breakfast | Творог с фруктами | needs_review | needs_review | нет | нет | 1 | да |
| 15 | breakfast | Смузи-боул | needs_review | needs_review | нет | нет | 1 | да |
| 16 | breakfast | Сырники с ягодами | needs_review | needs_review | да | нет | — | нет |
| 17 | breakfast | Пшённая каша с тыквой | needs_review | needs_review | да | нет | — | нет |
| 18 | breakfast | Гречневая каша с грибами | needs_review | needs_review | да | нет | — | нет |
| 19 | breakfast | Рисовая каша на молоке | verified | verified | нет | да | 1 | да |
| 20 | breakfast | Овсяноблин с бананом | needs_review | needs_review | да | нет | — | нет |
| 21 | breakfast | Блины с творогом | needs_review | needs_review | да | нет | — | нет |
| 22 | breakfast | Блины с яблоками | needs_review | needs_review | да | нет | — | нет |
| 23 | breakfast | Тосты с авокадо и яйцом | needs_review | needs_review | да | нет | — | нет |
| 24 | breakfast | Творожная запеканка | needs_review | needs_review | да | нет | — | нет |
| 25 | breakfast | Запечённые яблоки с творогом | needs_review | needs_review | да | нет | — | нет |
| 26 | breakfast | Ячневая каша с молоком | needs_review | needs_review | да | нет | — | нет |
| 27 | breakfast | Пшённая каша с яблоком | needs_review | needs_review | да | нет | — | нет |
| 28 | breakfast | Кукурузная каша с сыром | needs_review | needs_review | да | нет | — | нет |
| 29 | breakfast | Яйца пашот с тостом | needs_review | needs_review | да | нет | — | нет |
| 30 | breakfast | Шакшука | needs_review | needs_review | да | нет | — | нет |
| 31 | breakfast | Омлет со шпинатом | needs_review | needs_review | да | нет | — | нет |
| 32 | breakfast | Ленивые вареники | needs_review | needs_review | да | нет | — | нет |
| 33 | breakfast | Гранола с йогуртом | needs_review | needs_review | да | нет | — | нет |
| 34 | breakfast | Бутерброды с тунцом | needs_review | needs_review | да | нет | — | нет |
| 35 | breakfast | Морковные оладьи | needs_review | needs_review | да | нет | — | нет |
| 36 | soup | Борщ с говядиной | needs_review | needs_review | да | нет | 6 | да |
| 37 | soup | Куриный суп с вермишелью и картофелем | needs_review | needs_review | нет | нет | 9 | да |
| 38 | soup | Суп с куриными фрикадельками | needs_review | needs_review | да | нет | 6 | да |
| 39 | soup | Гороховый суп с копчёностями | needs_review | needs_review | нет | нет | 4 | да |
| 40 | soup | Турецкий чечевичный суп-пюре | needs_review | needs_review | да | нет | 5 | да |
| 41 | soup | Рассольник домашний с перловкой | needs_review | needs_review | нет | нет | 9 | да |
| 42 | soup | Солянка с сосисками, варёной колбасой и оливками | needs_review | needs_review | нет | нет | 10 | да |
| 43 | soup | Суп-пюре из брокколи | needs_review | needs_review | да | нет | — | нет |
| 44 | soup | Грибной суп с перловкой и овощным бульоном | needs_review | needs_review | да | нет | 5 | да |
| 45 | soup | Уха из белой рыбы | needs_review | needs_review | да | нет | — | нет |
| 46 | soup | Холодник со свёклой | needs_review | needs_review | да | нет | — | нет |
| 47 | soup | Суп с фрикадельками из индейки, рисом и овощами | needs_review | needs_review | нет | нет | 12 | да |
| 48 | soup | Минестроне с фасолью, овощами и вермишелью | needs_review | needs_review | нет | нет | 8 | да |
| 49 | soup | Суп из цветной капусты | needs_review | needs_review | да | нет | — | нет |
| 50 | soup | Крем-суп из шампиньонов | needs_review | needs_review | да | нет | — | нет |
| 51 | soup | Щи из свежей капусты | needs_review | needs_review | да | нет | — | нет |
| 52 | soup | Куриный суп с рисом | needs_review | needs_review | да | нет | — | нет |
| 53 | soup | Суп с клёцками | needs_review | needs_review | да | нет | — | нет |
| 54 | soup | Крем-суп из чечевицы | needs_review | needs_review | да | нет | — | нет |
| 55 | soup | Вермишелевый суп с индейкой | needs_review | needs_review | да | нет | — | нет |
| 56 | dinner | Драники классические | needs_review | needs_review | да | нет | — | нет |
| 57 | dinner | Картофельная бабка | needs_review | needs_review | да | нет | — | нет |
| 58 | dinner | Колдуны с мясом | needs_review | needs_review | да | нет | — | нет |
| 59 | dinner | Куриные котлеты с пюре | needs_review | needs_review | да | нет | — | нет |
| 60 | dinner | Тефтели в томатном соусе | needs_review | needs_review | да | нет | — | нет |
| 61 | dinner | Паста с курицей и сливками | needs_review | needs_review | да | нет | — | нет |
| 62 | dinner | Паста болоньезе | needs_review | needs_review | да | нет | — | нет |
| 63 | dinner | Паста с грибами | needs_review | needs_review | да | нет | — | нет |
| 64 | dinner | Рыбные котлеты с рисом | needs_review | needs_review | да | нет | — | нет |
| 65 | dinner | Минтай, запечённый с овощами | needs_review | needs_review | да | нет | — | нет |
| 66 | dinner | Курица с картофелем в духовке | needs_review | needs_review | да | нет | — | нет |
| 67 | dinner | Индейка с овощами на сковороде | needs_review | needs_review | да | нет | — | нет |
| 68 | dinner | Говядина тушёная с овощами | needs_review | needs_review | да | нет | — | нет |
| 69 | dinner | Свинина с гречкой | needs_review | needs_review | да | нет | — | нет |
| 70 | dinner | Плов с курицей | needs_review | needs_review | да | нет | — | нет |
| 71 | dinner | Рис с овощами и яйцом | needs_review | needs_review | да | нет | — | нет |
| 72 | dinner | Фаршированные перцы с мясом | needs_review | needs_review | да | нет | — | нет |
| 73 | dinner | Голубцы с мясом | needs_review | needs_review | да | нет | — | нет |
| 74 | dinner | Кабачки, фаршированные курицей | needs_review | needs_review | да | нет | — | нет |
| 75 | dinner | Запеканка картофельная с фаршем | needs_review | needs_review | да | нет | — | нет |
| 76 | dinner | Овощное рагу с фасолью | needs_review | needs_review | да | нет | — | нет |
| 77 | dinner | Гречка с куриной печенью | needs_review | needs_review | да | нет | — | нет |
| 78 | dinner | Куриные бёдра с рисом | needs_review | needs_review | да | нет | — | нет |
| 79 | dinner | Лосось с рисом и брокколи | needs_review | needs_review | да | нет | — | нет |
| 80 | dinner | Форель с картофелем в духовке | needs_review | needs_review | да | нет | — | нет |
| 81 | dinner | Креветки с овощами и лапшой | needs_review | needs_review | да | нет | — | нет |
| 82 | dinner | Фрикасе из курицы | needs_review | needs_review | да | нет | — | нет |
| 83 | dinner | Курица терияки с рисом | needs_review | needs_review | да | нет | — | нет |
| 84 | dinner | Котлеты из индейки с булгуром | needs_review | needs_review | да | нет | — | нет |
| 85 | dinner | Перловка с овощами | needs_review | needs_review | да | нет | — | нет |
| 86 | lunch | Салат с курицей и овощами | needs_review | needs_review | да | нет | — | нет |
| 87 | lunch | Салат с тунцом и яйцом | needs_review | needs_review | да | нет | — | нет |
| 88 | lunch | Винегрет | needs_review | needs_review | да | нет | — | нет |
| 89 | lunch | Салат из капусты и моркови | needs_review | needs_review | да | нет | — | нет |
| 90 | lunch | Салат с фасолью и овощами | needs_review | needs_review | да | нет | — | нет |
| 91 | dinner | Салат с авокадо и огурцом | needs_review | needs_review | да | нет | — | нет |
| 92 | dinner | Салат с курицей и ананасом | needs_review | needs_review | да | нет | — | нет |
| 93 | dinner | Салат из свёклы с орехами | needs_review | needs_review | да | нет | — | нет |
| 94 | dinner | Салат с креветками и авокадо | needs_review | needs_review | да | нет | — | нет |
| 95 | dinner | Салат из помидоров с фетой | needs_review | needs_review | да | нет | — | нет |
| 96 | breakfast | Яблоко с творогом и корицей | needs_review | needs_review | да | нет | — | нет |
| 97 | breakfast | Бананово-овсяные маффины | needs_review | needs_review | да | нет | — | нет |
| 98 | breakfast | Йогурт с ягодами и орехами | needs_review | needs_review | да | нет | — | нет |
| 99 | breakfast | Хумус с овощными палочками | needs_review | needs_review | да | нет | — | нет |
| 100 | breakfast | Творожный десерт с бананом | needs_review | needs_review | да | нет | — | нет |
| 101 | lunch | Греческий салат с фетаксой | needs_review | needs_review | нет | нет | 2 | да |
| 102 | dinner | Соте из креветок с рисом и овощами | needs_review | needs_review | нет | нет | 2 | да |
| 103 | breakfast | Сырники из нежирного творога | needs_review | needs_review | нет | нет | 4 | да |
| 104 | soup | Тыквенный суп-пюре с курицей и картофелем | needs_review | needs_review | нет | нет | 4 | да |
| 105 | breakfast | Овсяноблин с бананом без блендера | needs_review | needs_review | нет | нет | 4 | да |
| 107 | soup | Сытный куриный суп с вермишелью | needs_review | needs_review | нет | нет | 6 | да |
| 106 | soup | Чечевичный суп с томатами | needs_review | needs_review | да | нет | 4 | да |
| 108 | soup | Суп с куриными фрикадельками и овощами | needs_review | needs_review | да | нет | 6 | да |
| 109 | soup | Гороховый суп с картофелем и морковью | needs_review | needs_review | нет | нет | 8 | да |
| 110 | dinner | Плов с куриным бедром | needs_review | needs_review | нет | нет | 4 | да |
| 111 | dinner | Морской окунь с запечённым картофелем и лимонным маринадом | needs_review | needs_review | нет | нет | 6 | да |
| 112 | dinner | Плов с куриным филе (лёгкий вариант) | needs_review | needs_review | нет | нет | 6 | да |
| 113 | soup | Щи из свежей капусты с куриной грудкой | needs_review | needs_review | нет | нет | 10 | да |
| 114 | dinner | Индейка тушёная с томатами и овощами | needs_review | needs_review | нет | нет | 2 | да |
| 115 | dinner | Индейка с баклажаном и сладким перцем | needs_review | needs_review | нет | нет | 5 | да |
| 116 | soup | Мясная солянка с говядиной, ветчиной и копчёной колбасой | needs_review | needs_review | нет | нет | 6 | да |
| family-lentil-soup-composition | soup | Томатный суп с чечевицей и персональной добавкой | editorial_draft | needs_review | нет | нет | 4 | нет |
| family-vegetable-stew-composition | lunch | Овощное рагу с персональной добавкой | editorial_draft | needs_review | нет | нет | 4 | нет |
| 119 | dinner | Свинина с тушёной капустой | editorial_draft | needs_review | да | нет | 4 | нет |
| 120 | dinner | Карри из нута с томатами и рисом | editorial_draft | needs_review | да | нет | 3 | нет |
| 121 | dinner | Говядина с рисом и сладким перцем | editorial_draft | needs_review | да | нет | 3 | нет |
| 122 | dinner | Запечённая треска с картофелем и лимоном | editorial_draft | needs_review | да | нет | 3 | нет |
| 123 | dinner | Паста с томатами и грибами | editorial_draft | needs_review | да | нет | 3 | нет |
| 124 | dinner | Котлеты из чечевицы с овощным гарниром | editorial_draft | needs_review | да | нет | 3 | нет |
| 125 | dinner | Креветки с овощами и лапшой | editorial_draft | needs_review | да | нет | 3 | нет |
| 126 | dinner | Запечённые баклажаны с томатами и фасолью | editorial_draft | needs_review | да | нет | 3 | нет |
| 127 | soup | Густой суп из красной чечевицы со шпинатом | source_checked_test | ingredient_list_checked_label_check_required | да | да | 6 | да |
| 128 | dinner | Рыба с белой фасолью и овощами по-средиземноморски | source_checked_test | ingredient_list_checked_label_check_required | нет | да | 4 | да |
| 129 | dinner | Овощное рагу с двумя видами фасоли | source_checked_test | ingredient_list_checked_label_check_required | нет | да | 8 | да |

## Следующий шаг

Сопоставить runtime-записи с шестью редакторскими документами и источниками. Затем сформировать реестр пробелов: какие карточки можно восстановить как ту же рецептуру, какие являются отдельными вариантами, какие — только компонентами, а какие следует исключить из текущего планировщика до замены. Не менять статусы и не расширять допуск аллергиков на основании одной этой инвентаризации.

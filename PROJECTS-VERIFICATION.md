# Сверка исходных архивов с опубликованными проектами

Я проверил оба вложенных архива, прочитал структуру исходников и README, а затем сверил основные функции и тексты с опубликованными GitHub Pages и case study. Ключевые описания на новых страницах портфолио опираются на эти материалы.

## Premium Watches

- Архив `premium-watches-portfolio.zip` содержит `index.html`, `css/style.css`, текстовый fallback `css/noscript.css`, папку `js/` с производственным bundle `app.min.js`, локальные файлы Cormorant Garamond для логотипа и уведомления о лицензиях.
- В архивном README описаны шесть сцен, процедурная геометрия, разборка/сборка, сцена задней крышки, поворот модели от указателя/касания и адаптивная версия.
- Опубликованная страница показывает те же шесть сцен и текстовые главы; case study подтверждает Three.js, GSAP, ScrollTrigger, Lenis и WebGL 2, а также AI-assisted workflow под моим контролем.
- В архиве отсутствуют локальные WOFF2 для Raleway и Literata: README исходного проекта говорит, что они загружаются через Google Fonts. Для портфолио используются те же семейства через запрос из `<head>` до прелоудера.
- Ссылки проверены: [проект](https://gitsirop.github.io/premium-watches-portfolio/), [кейс](https://gitsirop.github.io/premium-watches-case-study/), [репозиторий проекта](https://github.com/gitsirop/premium-watches-portfolio), [репозиторий кейса](https://github.com/gitsirop/premium-watches-case-study).

## MELLOWDAY

- Архив `mellowday.zip` содержит `index.html`, `static/css/styles.css`, ES-модули интерфейса и корзины, карусель, WebGL-модуль, девять PNG-фотографий товаров, локальный fallback молочного всплеска и `tests/test_frontend.mjs`.
- Каталог проекта содержит ровно девять позиций: шесть милкшейков и три булочки. Основные разделы — меню, корзина и контакты. Это совпадает с опубликованной страницей и case study.
- Case study подтверждает интерактивную лупу, автоматическую карусель, процедурное молоко на WebGL с PNG-fallback и отключение тяжёлой 3D-сцены на телефонах. Это демонстрационный frontend-прототип: он не принимает реальные заказы и платежи.
- Папка `static/assets/fonts/` в архиве содержит только README, без WOFF2. Исходный README указывает Unbounded и Raleway через Google Fonts. Портфолио использует те же семейства через запрос из `<head>`.
- Ссылки проверены: [проект](https://gitsirop.github.io/mellowday/), [кейс](https://gitsirop.github.io/mellowday-case-study/), [репозиторий проекта](https://github.com/gitsirop/mellowday), [репозиторий кейса](https://github.com/gitsirop/mellowday-case-study).

## Итог

Ключевые свойства архивов и опубликованных версий совпадают. Основное ограничение по локальным шрифтам — их не было в приложенных архивах в полном составе; в новом портфолио я не подменял их случайными файлами. Если Google Fonts недоступен, интерфейс переключается на системные fallback-шрифты.

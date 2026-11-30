import type { LocalizedText } from "./types";

/** Why pick a module and what it costs: short, factual points. */
export interface Tradeoffs {
  pros: LocalizedText[];
  cons: LocalizedText[];
}

const l = (en: string, az: string, ru: string, tr: string): LocalizedText => ({
  az,
  en,
  ru,
  tr,
});

const copiedComponents = (primitives: string): Tradeoffs => ({
  pros: [
    l(
      "The component code lives in your project, so you can change anything.",
      "Komponentlərin kodu layihənin içindədir, istədiyini dəyişə bilərsən.",
      "Код компонентов лежит в проекте: можно изменить что угодно.",
      "Bileşen kodu projenin içinde, istediğin her şeyi değiştirebilirsin.",
    ),
    l(
      `Accessible primitives (${primitives}) styled with Tailwind.`,
      `Əlçatan əsas komponentlər (${primitives}), Tailwind ilə stillənib.`,
      `Доступные примитивы (${primitives}) со стилями на Tailwind.`,
      `Erişilebilir temel bileşenler (${primitives}), Tailwind ile stillenmiş.`,
    ),
  ],
  cons: [
    l(
      "Updates aren't an npm upgrade: you bring in upstream changes yourself.",
      "Yeniləmə npm upgrade deyil: yeni dəyişiklikləri özün köçürürsən.",
      "Обновление — не npm upgrade: изменения из апстрима переносите сами.",
      "Güncelleme npm upgrade değil: yeni değişiklikleri kendin taşırsın.",
    ),
    l(
      "Needs Tailwind CSS.",
      "Tailwind CSS tələb edir.",
      "Требует Tailwind CSS.",
      "Tailwind CSS gerektirir.",
    ),
  ],
});

const material = l(
  "Looks like Material Design unless you restyle it.",
  "Yenidən stilləməsən, Material Design kimi görünür.",
  "Выглядит как Material Design, пока не переделаете стили.",
  "Yeniden stillemezsen Material Design gibi görünür.",
);

/** Every module's entry, by module id. */
export const tradeoffs: Readonly<Record<string, Tradeoffs>> = {
  tailwind: {
    pros: [
      l(
        "Style right in the markup: no class names to invent, no CSS files to keep in sync.",
        "Stil birbaşa markup-da: class adı uydurmaq və CSS faylını sinxron saxlamaq lazım deyil.",
        "Стили прямо в разметке: не нужно придумывать имена классов и синхронизировать CSS-файлы.",
        "Stil doğrudan markup'ta: sınıf adı uydurmak ve CSS dosyasını senkron tutmak gerekmez.",
      ),
      l(
        "Only the classes you use end up in the CSS; v4 needs almost no config.",
        "CSS-ə yalnız istifadə etdiyin class-lar düşür; v4 demək olar ki, config tələb etmir.",
        "В CSS попадают только используемые классы; v4 почти не требует настройки.",
        "CSS'e yalnızca kullandığın sınıflar girer; v4 neredeyse hiç ayar istemez.",
      ),
    ],
    cons: [
      l(
        "Long class lists in the markup, and utility names to learn.",
        "Markup-da uzun class siyahıları və öyrənilməli utility adları.",
        "Длинные списки классов в разметке и названия утилит, которые нужно выучить.",
        "Markup'ta uzun sınıf listeleri ve öğrenilmesi gereken utility adları.",
      ),
    ],
  },
  sass: {
    pros: [
      l(
        "Variables, nesting and mixins on top of CSS; any CSS file is valid SCSS.",
        "CSS üzərində dəyişənlər, iç-içə yazılış və mixin-lər; istənilən CSS faylı düzgün SCSS-dir.",
        "Переменные, вложенность и миксины поверх CSS; любой CSS-файл — валидный SCSS.",
        "CSS üzerine değişkenler, iç içe yazım ve mixin'ler; her CSS dosyası geçerli bir SCSS'tir.",
      ),
      l(
        "Compiles to plain CSS: no JavaScript in the browser.",
        "Adi CSS-ə çevrilir: brauzerdə JavaScript yoxdur.",
        "Компилируется в обычный CSS: никакого JavaScript в браузере.",
        "Düz CSS'e derlenir: tarayıcıda JavaScript yok.",
      ),
    ],
    cons: [
      l(
        "Modern CSS now has nesting and variables, so it adds less than it used to.",
        "Müasir CSS-də artıq iç-içə yazılış və dəyişənlər var, ona görə əvvəlki qədər fayda vermir.",
        "В современном CSS уже есть вложенность и переменные, так что пользы меньше, чем раньше.",
        "Modern CSS'te artık iç içe yazım ve değişkenler var, bu yüzden eskisi kadar fayda sağlamaz.",
      ),
      l(
        "Naming and structure are up to you.",
        "Adlandırma və struktur sənin öhdəndədir.",
        "Именование и структура — на вас.",
        "Adlandırma ve yapı sana kalmış.",
      ),
    ],
  },
  shadcn: copiedComponents("Radix"),
  "shadcn-vue": copiedComponents("Reka UI"),
  "shadcn-svelte": copiedComponents("Bits UI"),
  mui: {
    pros: [
      l(
        "A large, mature component set with thorough docs.",
        "Böyük, yetkin komponent dəsti və ətraflı sənədlər.",
        "Большой зрелый набор компонентов с подробной документацией.",
        "Geniş, olgun bir bileşen seti ve ayrıntılı dokümantasyon.",
      ),
      l(
        "Material Design out of the box, with a theme to change it.",
        "Hazır Material Design və onu dəyişmək üçün tema.",
        "Material Design из коробки и тема для его изменения.",
        "Hazır Material Design ve onu değiştirmek için tema.",
      ),
    ],
    cons: [
      material,
      l(
        "More JavaScript than headless or copied-in components.",
        "Headless və ya layihəyə köçürülən komponentlərdən daha çox JavaScript.",
        "Больше JavaScript, чем у headless или скопированных компонентов.",
        "Headless veya projeye kopyalanan bileşenlerden daha fazla JavaScript.",
      ),
    ],
  },
  "chakra-ui": {
    pros: [
      l(
        "Accessible components you style with props, quick to put together.",
        "Props ilə stillənən əlçatan komponentlər, tez yığılır.",
        "Доступные компоненты, стилизуемые пропсами, быстро собираются.",
        "Props ile stillenen erişilebilir bileşenler, hızla bir araya gelir.",
      ),
      l(
        "Design tokens and dark mode built in.",
        "Design token-lər və qaranlıq rejim daxildir.",
        "Дизайн-токены и тёмная тема встроены.",
        "Tasarım token'ları ve karanlık mod dahili.",
      ),
    ],
    cons: [
      l(
        "Styles are computed at runtime (CSS-in-JS), which costs JavaScript.",
        "Stillər işləmə vaxtı hesablanır (CSS-in-JS), bu da JavaScript hesabınadır.",
        "Стили вычисляются во время работы (CSS-in-JS), это стоит JavaScript.",
        "Stiller çalışma anında hesaplanır (CSS-in-JS), bu da JavaScript'e mal olur.",
      ),
      l(
        "v3 changed many APIs, so older examples often don't apply.",
        "v3 bir çox API-ni dəyişib, köhnə nümunələr çox vaxt uyğun gəlmir.",
        "v3 изменила многие API, старые примеры часто не подходят.",
        "v3 birçok API'yi değiştirdi, eski örnekler çoğu zaman uymaz.",
      ),
    ],
  },
  mantine: {
    pros: [
      l(
        "100+ components and many hooks, with packages for dates, forms and notifications.",
        "100+ komponent və çoxlu hook; tarix, forma və bildirişlər üçün paketlər.",
        "100+ компонентов и множество хуков, пакеты для дат, форм и уведомлений.",
        "100+ bileşen ve çok sayıda hook; tarih, form ve bildirimler için paketler.",
      ),
      l(
        "Styled with plain CSS (CSS modules), no CSS-in-JS runtime.",
        "Adi CSS ilə stillənir (CSS modules), CSS-in-JS runtime yoxdur.",
        "Стили на обычном CSS (CSS-модули), без рантайма CSS-in-JS.",
        "Düz CSS ile stillenir (CSS modules), CSS-in-JS çalışma zamanı yok.",
      ),
    ],
    cons: [
      l(
        "Its own styling system; mixing it with Tailwind takes care.",
        "Öz stil sistemi var; Tailwind ilə qarışdırmaq diqqət tələb edir.",
        "Своя система стилей; совмещать с Tailwind нужно аккуратно.",
        "Kendi stil sistemi var; Tailwind ile karıştırmak dikkat ister.",
      ),
    ],
  },
  primevue: {
    pros: [
      l(
        "90+ components, including a full-featured DataTable.",
        "90+ komponent, o cümlədən imkanları geniş DataTable.",
        "90+ компонентов, включая мощный DataTable.",
        "Gelişmiş bir DataTable dahil 90+ bileşen.",
      ),
      l(
        "Themes built from design tokens, or an unstyled mode for your own CSS.",
        "Design token-lərdən qurulan temalar və ya öz CSS-in üçün stilsiz rejim.",
        "Темы на дизайн-токенах или режим без стилей для своего CSS.",
        "Tasarım token'larıyla temalar ya da kendi CSS'in için stilsiz mod.",
      ),
    ],
    cons: [
      l(
        "A large API; deep restyling of the themed mode takes learning.",
        "Böyük API; temalı rejimi dərindən yenidən stilləmək öyrənmə tələb edir.",
        "Большой API; глубокая переделка темы требует времени на изучение.",
        "Geniş bir API; temalı modu derinlemesine yeniden stillemek öğrenme ister.",
      ),
    ],
  },
  vuetify: {
    pros: [
      l(
        "A complete Material Design framework: layout, grid and many components.",
        "Tam Material Design framework-u: layout, grid və çoxlu komponent.",
        "Полный фреймворк Material Design: раскладка, сетка и множество компонентов.",
        "Eksiksiz bir Material Design framework'ü: layout, grid ve birçok bileşen.",
      ),
      l(
        "Mature, with a large community.",
        "Yetkindir, böyük icması var.",
        "Зрелый, с большим сообществом.",
        "Olgun ve geniş bir topluluğu var.",
      ),
    ],
    cons: [
      material,
      l(
        "Heavier than headless component libraries.",
        "Headless komponent kitabxanalarından ağırdır.",
        "Тяжелее headless-библиотек компонентов.",
        "Headless bileşen kütüphanelerinden daha ağır.",
      ),
    ],
  },
  "angular-material": {
    pros: [
      l(
        "Made by the Angular team and released with Angular.",
        "Angular komandası hazırlayır və Angular ilə birlikdə buraxılır.",
        "Делается командой Angular и выходит вместе с Angular.",
        "Angular ekibi geliştirir ve Angular ile birlikte yayımlanır.",
      ),
      l(
        "Strong accessibility (the CDK) and Material 3 theming.",
        "Güclü əlçatanlıq (CDK) və Material 3 temaları.",
        "Сильная доступность (CDK) и темы Material 3.",
        "Güçlü erişilebilirlik (CDK) ve Material 3 temaları.",
      ),
    ],
    cons: [
      l(
        "Fewer components than the biggest kits.",
        "Ən böyük kitlərdən daha az komponent.",
        "Меньше компонентов, чем в крупнейших наборах.",
        "En büyük kitlerden daha az bileşen.",
      ),
      material,
    ],
  },
  "redux-toolkit": {
    pros: [
      l(
        "One predictable store, with Redux DevTools to step through every change.",
        "Bir proqnozlaşdırıla bilən store və hər dəyişikliyi addım-addım izləmək üçün Redux DevTools.",
        "Один предсказуемый стор и Redux DevTools, чтобы пройти по каждому изменению.",
        "Tek ve öngörülebilir bir store, her değişikliği adım adım izlemek için Redux DevTools.",
      ),
      l(
        "RTK Query for data fetching comes with it.",
        "Data almaq üçün RTK Query daxildir.",
        "RTK Query для загрузки данных идёт в комплекте.",
        "Veri çekmek için RTK Query dahil.",
      ),
    ],
    cons: [
      l(
        "More setup than Zustand: slices, actions and a Provider.",
        "Zustand-dan çox quraşdırma: slice-lar, action-lar və Provider.",
        "Больше настройки, чем у Zustand: слайсы, экшены и Provider.",
        "Zustand'dan daha fazla kurulum: slice'lar, action'lar ve Provider.",
      ),
    ],
  },
  zustand: {
    pros: [
      l(
        "Tiny and simple: a hook, no Provider.",
        "Kiçik və sadə: bir hook, Provider yoxdur.",
        "Крошечный и простой: хук без Provider.",
        "Küçük ve basit: bir hook, Provider yok.",
      ),
      l(
        "The store works outside components too.",
        "Store komponentlərdən kənarda da işləyir.",
        "Стор работает и вне компонентов.",
        "Store bileşenlerin dışında da çalışır.",
      ),
    ],
    cons: [
      l(
        "Few conventions: a big store needs a structure you choose.",
        "Az qayda var: böyük store üçün strukturu özün seçirsən.",
        "Мало соглашений: для большого стора структуру выбираете сами.",
        "Az kural var: büyük bir store için yapıyı sen seçersin.",
      ),
    ],
  },
  pinia: {
    pros: [
      l(
        "The official Vue store, shown in Vue DevTools.",
        "Rəsmi Vue store-u, Vue DevTools-da görünür.",
        "Официальный стор Vue, виден в Vue DevTools.",
        "Resmî Vue store'u, Vue DevTools'ta görünür.",
      ),
      l(
        "Fully typed, and works with SSR and Nuxt.",
        "Tam tiplənib, SSR və Nuxt ilə işləyir.",
        "Полностью типизирован, работает с SSR и Nuxt.",
        "Tamamen tipli, SSR ve Nuxt ile çalışır.",
      ),
    ],
    cons: [
      l(
        "An extra layer for small apps, where composables are enough.",
        "Kiçik tətbiqlər üçün əlavə qatdır, orada composable-lar kifayətdir.",
        "Лишний слой для маленьких приложений, где хватает composables.",
        "Küçük uygulamalar için fazladan bir katman; orada composable'lar yeterli.",
      ),
    ],
  },
  builtin: {
    pros: [
      l(
        "No package: the framework's own runes or signals.",
        "Paket yoxdur: framework-un öz rune-ları və ya signal-ları.",
        "Без пакета: собственные руны или сигналы фреймворка.",
        "Paket yok: framework'ün kendi rune'ları veya signal'leri.",
      ),
      l(
        "Nothing new to learn.",
        "Yeni bir şey öyrənmək lazım deyil.",
        "Ничего нового учить не нужно.",
        "Öğrenecek yeni bir şey yok.",
      ),
    ],
    cons: [
      l(
        "No store devtools or conventions; the structure is yours.",
        "Store üçün devtools və qaydalar yoxdur; struktur səndədir.",
        "Нет devtools для стора и соглашений; структура на вас.",
        "Store için devtools ve kurallar yok; yapı sende.",
      ),
    ],
  },
  "react-router": {
    pros: [
      l(
        "The most used React router: big community, many examples.",
        "Ən çox istifadə olunan React router-i: böyük icma, çoxlu nümunə.",
        "Самый популярный роутер для React: большое сообщество, много примеров.",
        "En çok kullanılan React router'ı: büyük topluluk, bol örnek.",
      ),
      l(
        "Nested routes and layouts.",
        "İç-içə route-lar və layout-lar.",
        "Вложенные маршруты и лэйауты.",
        "İç içe route'lar ve layout'lar.",
      ),
    ],
    cons: [
      l(
        "Params and links are less type-safe than in TanStack Router.",
        "Parametrlər və linklər TanStack Router-dəkindən az tip-təhlükəsizdir.",
        "Параметры и ссылки менее типобезопасны, чем в TanStack Router.",
        "Parametreler ve linkler TanStack Router'dakinden daha az tip güvenli.",
      ),
    ],
  },
  "vue-router": {
    pros: [
      l(
        "The official router, shown in Vue DevTools.",
        "Rəsmi router, Vue DevTools-da görünür.",
        "Официальный роутер, виден в Vue DevTools.",
        "Resmî router, Vue DevTools'ta görünür.",
      ),
      l(
        "Lazy-loaded routes and navigation guards.",
        "Lazy yüklənən route-lar və naviqasiya guard-ları.",
        "Ленивая загрузка маршрутов и навигационные guards.",
        "Lazy yüklenen route'lar ve navigasyon guard'ları.",
      ),
    ],
    cons: [
      l(
        "Routes are listed by hand; file-based routing needs a plugin.",
        "Route-lar əllə yazılır; fayl əsaslı routing üçün plugin lazımdır.",
        "Маршруты задаются вручную; для маршрутизации по файлам нужен плагин.",
        "Route'lar elle yazılır; dosya tabanlı routing için eklenti gerekir.",
      ),
    ],
  },
  "solid-router": {
    pros: [
      l(
        "The official SolidJS router, with nested routes.",
        "Rəsmi SolidJS router-i, iç-içə route-larla.",
        "Официальный роутер SolidJS с вложенными маршрутами.",
        "İç içe route'larıyla resmî SolidJS router'ı.",
      ),
      l(
        "Loads a route's data before it renders.",
        "Route-un datasını render-dən əvvəl yükləyir.",
        "Загружает данные маршрута до рендера.",
        "Route'un verisini render'dan önce yükler.",
      ),
    ],
    cons: [
      l(
        "Fewer examples and answers online than React's routers.",
        "İnternetdə React router-lərindən az nümunə və cavab var.",
        "Меньше примеров и ответов в сети, чем у роутеров React.",
        "İnternette React router'larından daha az örnek ve cevap var.",
      ),
    ],
  },
  "tanstack-router": {
    pros: [
      l(
        "Fully type-safe routes, params and search params.",
        "Tam tip-təhlükəsiz route-lar, parametrlər və search parametrləri.",
        "Полностью типобезопасные маршруты, параметры и search-параметры.",
        "Tamamen tip güvenli route'lar, parametreler ve arama parametreleri.",
      ),
      l(
        "File-based routes with code splitting, and data loading built in.",
        "Code splitting ilə fayl əsaslı route-lar və daxili data yükləmə.",
        "Маршруты по файлам с разделением кода и встроенной загрузкой данных.",
        "Kod bölmeli dosya tabanlı route'lar ve dahili veri yükleme.",
      ),
    ],
    cons: [
      l(
        "Needs its Vite plugin, and has more concepts to learn.",
        "Öz Vite plugin-i lazımdır və öyrəniləcək anlayışlar çoxdur.",
        "Нужен его Vite-плагин и больше понятий для изучения.",
        "Kendi Vite eklentisi gerekir ve öğrenilecek kavram çok.",
      ),
    ],
  },
  "preact-iso": {
    pros: [
      l(
        "Tiny, from the Preact team; plain <a> links just work.",
        "Kiçikdir, Preact komandasındandır; adi <a> linkləri olduğu kimi işləyir.",
        "Крошечный, от команды Preact; обычные ссылки <a> просто работают.",
        "Küçük, Preact ekibinden; düz <a> linkleri olduğu gibi çalışır.",
      ),
      l(
        "Lazy routes and prerendering.",
        "Lazy route-lar və prerender.",
        "Ленивые маршруты и пререндеринг.",
        "Lazy route'lar ve önceden render.",
      ),
    ],
    cons: [
      l(
        "Minimal: no data loaders or typed routes.",
        "Minimaldır: data loader-lər və tipli route-lar yoxdur.",
        "Минимализм: нет загрузчиков данных и типизированных маршрутов.",
        "Minimal: veri yükleyicileri ve tipli route'lar yok.",
      ),
    ],
  },
  axios: {
    pros: [
      l(
        "Interceptors, a base URL, timeouts and JSON handling in one place.",
        "Interceptor-lar, base URL, timeout-lar və JSON emalı bir yerdə.",
        "Интерсепторы, базовый URL, таймауты и работа с JSON в одном месте.",
        "Interceptor'lar, base URL, zaman aşımları ve JSON işleme tek yerde.",
      ),
      l(
        "The same API in the browser and in Node.",
        "Brauzerdə və Node-da eyni API.",
        "Одинаковый API в браузере и в Node.",
        "Tarayıcıda ve Node'da aynı API.",
      ),
    ],
    cons: [
      l(
        "A package for what the built-in fetch now mostly covers.",
        "Daxili fetch-in artıq çox hissəsini əhatə etdiyi iş üçün əlavə paket.",
        "Лишний пакет для того, что теперь в основном умеет встроенный fetch.",
        "Yerleşik fetch'in artık çoğunu karşıladığı iş için ek bir paket.",
      ),
    ],
  },
  "tanstack-query": {
    pros: [
      l(
        "Caching, background refetching, retries, loading and error states handled for you.",
        "Keş, arxa planda yeniləmə, təkrar cəhdlər, yüklənmə və xəta halları sənin yerinə idarə olunur.",
        "Кэш, фоновое обновление, повторы, состояния загрузки и ошибок — всё сделано за вас.",
        "Önbellek, arka planda yenileme, tekrar denemeler, yükleme ve hata durumları senin yerine yönetilir.",
      ),
      l(
        "Devtools that show every query and its state.",
        "Hər sorğunu və onun halını göstərən devtools.",
        "Devtools показывают каждый запрос и его состояние.",
        "Her sorguyu ve durumunu gösteren devtools.",
      ),
    ],
    cons: [
      l(
        "New concepts to learn: query keys and invalidation.",
        "Öyrəniləcək yeni anlayışlar: query key-lər və invalidation.",
        "Новые понятия: ключи запросов и инвалидация.",
        "Öğrenilecek yeni kavramlar: query key'ler ve invalidation.",
      ),
      l(
        "Only for server data; app state still needs its own place.",
        "Yalnız server datası üçündür; tətbiqin öz state-i üçün başqa yer lazımdır.",
        "Только для серверных данных; состоянию приложения нужно своё место.",
        "Yalnızca sunucu verisi için; uygulamanın kendi state'i başka bir yer ister.",
      ),
    ],
  },
  "tanstack-form": {
    pros: [
      l(
        "Type-safe fields and values, in React, Vue, Solid, Svelte and Angular alike.",
        "Tip-təhlükəsiz sahələr və dəyərlər; React, Vue, Solid, Svelte və Angular-da eyni.",
        "Типобезопасные поля и значения — одинаково в React, Vue, Solid, Svelte и Angular.",
        "Tip güvenli alanlar ve değerler; React, Vue, Solid, Svelte ve Angular'da aynı.",
      ),
      l(
        "Validates with any Standard Schema library, such as Zod or Yup.",
        "İstənilən Standard Schema kitabxanası ilə yoxlayır, məsələn Zod və ya Yup.",
        "Валидирует любой библиотекой Standard Schema, например Zod или Yup.",
        "Zod veya Yup gibi herhangi bir Standard Schema kütüphanesiyle doğrular.",
      ),
    ],
    cons: [
      l(
        "Younger, with fewer examples than React Hook Form.",
        "Daha gəncdir, React Hook Form-dan az nümunəsi var.",
        "Моложе, примеров меньше, чем у React Hook Form.",
        "Daha genç, React Hook Form'dan daha az örneği var.",
      ),
    ],
  },
  "react-hook-form": {
    pros: [
      l(
        "Uncontrolled inputs mean few re-renders, even in large forms.",
        "Kontrolsuz input-lar sayəsində böyük formalarda belə az yenidən render olur.",
        "Неконтролируемые поля — мало перерисовок даже в больших формах.",
        "Kontrolsüz input'lar sayesinde büyük formlarda bile az yeniden render olur.",
      ),
      l(
        "Mature, with many examples and resolvers for Zod and Yup.",
        "Yetkindir; çoxlu nümunə, Zod və Yup üçün resolver-lər var.",
        "Зрелая, много примеров и резолверы для Zod и Yup.",
        "Olgun; bol örnek, Zod ve Yup için resolver'lar var.",
      ),
    ],
    cons: [
      l(
        "React only; controlled UI-kit inputs need a Controller wrapper.",
        "Yalnız React üçündür; UI kitlərin kontrollu input-ları Controller ilə bükülməlidir.",
        "Только React; контролируемые поля UI-китов нужно оборачивать в Controller.",
        "Yalnızca React; UI kit'lerin kontrollü input'ları Controller ile sarılmalı.",
      ),
    ],
  },
  zod: {
    pros: [
      l(
        "Types are inferred from the schema, so you write the shape once.",
        "Tiplər sxemdən çıxarılır, strukturu bir dəfə yazırsan.",
        "Типы выводятся из схемы: структуру пишете один раз.",
        "Tipler şemadan çıkarılır, yapıyı bir kez yazarsın.",
      ),
      l(
        "The most used schema library, with integrations everywhere.",
        "Ən çox istifadə olunan sxem kitabxanası, hər yerdə inteqrasiyası var.",
        "Самая популярная библиотека схем, интеграции повсюду.",
        "En çok kullanılan şema kütüphanesi, her yerde entegrasyonu var.",
      ),
    ],
    cons: [
      l(
        "More JavaScript than minimal validators such as Valibot.",
        "Valibot kimi minimal validator-lardan daha çox JavaScript.",
        "Больше JavaScript, чем у минималистичных валидаторов вроде Valibot.",
        "Valibot gibi minimal doğrulayıcılardan daha fazla JavaScript.",
      ),
    ],
  },
  yup: {
    pros: [
      l(
        "A chainable API many developers already know.",
        "Bir çox developerin artıq tanıdığı zəncirvari API.",
        "Цепочечный API, знакомый многим разработчикам.",
        "Birçok geliştiricinin zaten bildiği zincirleme API.",
      ),
      l(
        "A Standard Schema since 1.7, so forms take it directly.",
        "1.7-dən Standard Schema-dır, formalar onu birbaşa qəbul edir.",
        "С версии 1.7 это Standard Schema, формы принимают её напрямую.",
        "1.7'den beri Standard Schema; formlar onu doğrudan kabul eder.",
      ),
    ],
    cons: [
      l(
        "Weaker TypeScript inference than Zod.",
        "TypeScript tip çıxarışı Zod-dan zəifdir.",
        "Вывод типов TypeScript слабее, чем у Zod.",
        "TypeScript tip çıkarımı Zod'dan zayıf.",
      ),
    ],
  },
  "react-i18next": {
    pros: [
      l(
        "Built on i18next: plurals, interpolation, namespaces and lazy-loaded translations.",
        "i18next üzərində qurulub: cəm formaları, interpolyasiya, namespace-lər və lazy yüklənən tərcümələr.",
        "На базе i18next: множественные числа, интерполяция, неймспейсы и ленивая загрузка переводов.",
        "i18next üzerine kurulu: çoğul biçimler, interpolasyon, namespace'ler ve lazy yüklenen çeviriler.",
      ),
      l(
        "Very widely used, with many plugins.",
        "Çox geniş istifadə olunur, plugin-i çoxdur.",
        "Очень популярна, много плагинов.",
        "Çok yaygın kullanılır, çok sayıda eklentisi var.",
      ),
    ],
    cons: [
      l(
        "Translation keys aren't type-checked without extra setup.",
        "Əlavə quraşdırma olmadan tərcümə açarları tip yoxlamasından keçmir.",
        "Без дополнительной настройки ключи переводов не проверяются типами.",
        "Ek kurulum olmadan çeviri anahtarları tip kontrolünden geçmez.",
      ),
    ],
  },
  "vue-i18n": {
    pros: [
      l(
        "The standard i18n library for Vue, with Composition API support.",
        "Vue üçün standart i18n kitabxanası, Composition API dəstəyi ilə.",
        "Стандартная i18n-библиотека для Vue с поддержкой Composition API.",
        "Vue için standart i18n kütüphanesi, Composition API desteğiyle.",
      ),
      l(
        "Plurals, and number and date formatting.",
        "Cəm formaları, rəqəm və tarix formatlama.",
        "Множественные числа, форматирование чисел и дат.",
        "Çoğul biçimler, sayı ve tarih biçimlendirme.",
      ),
    ],
    cons: [
      l(
        "Translation keys aren't type-checked without extra setup.",
        "Əlavə quraşdırma olmadan tərcümə açarları tip yoxlamasından keçmir.",
        "Без дополнительной настройки ключи переводов не проверяются типами.",
        "Ek kurulum olmadan çeviri anahtarları tip kontrolünden geçmez.",
      ),
    ],
  },
  vitest: {
    pros: [
      l(
        "Uses your Vite config, so tests see the same aliases and plugins; fast watch mode.",
        "Vite config-ini istifadə edir, testlər eyni alias və plugin-ləri görür; sürətli watch rejimi.",
        "Использует ваш конфиг Vite: те же алиасы и плагины; быстрый watch-режим.",
        "Vite config'ini kullanır, testler aynı alias ve eklentileri görür; hızlı watch modu.",
      ),
      l(
        "A Jest-compatible API.",
        "Jest ilə uyğun API.",
        "API, совместимый с Jest.",
        "Jest uyumlu API.",
      ),
    ],
    cons: [
      l(
        "Runs in Node with a simulated DOM; a real browser needs Playwright or browser mode.",
        "Node-da simulyasiya edilmiş DOM ilə işləyir; real brauzer üçün Playwright və ya browser mode lazımdır.",
        "Работает в Node с эмуляцией DOM; для настоящего браузера нужен Playwright или browser mode.",
        "Node'da simüle edilmiş DOM ile çalışır; gerçek tarayıcı için Playwright veya browser mode gerekir.",
      ),
    ],
  },
  "testing-library": {
    pros: [
      l(
        "Tests what users see and do, not implementation details.",
        "İstifadəçinin gördüyünü və etdiyini yoxlayır, daxili detalları yox.",
        "Проверяет то, что видит и делает пользователь, а не детали реализации.",
        "Kullanıcının gördüğünü ve yaptığını test eder, iç detayları değil.",
      ),
      l(
        "The same approach in every framework.",
        "Hər framework-da eyni yanaşma.",
        "Один и тот же подход во всех фреймворках.",
        "Her framework'te aynı yaklaşım.",
      ),
    ],
    cons: [
      l(
        "Finding elements by role and text takes some getting used to.",
        "Elementləri rol və mətnə görə tapmağa öyrəşmək vaxt aparır.",
        "К поиску элементов по роли и тексту нужно привыкнуть.",
        "Öğeleri role ve metne göre bulmaya alışmak zaman alır.",
      ),
    ],
  },
  playwright: {
    pros: [
      l(
        "Tests in real browsers (Chromium, Firefox, WebKit), waiting for elements by itself.",
        "Real brauzerlərdə (Chromium, Firefox, WebKit) test edir, elementləri özü gözləyir.",
        "Тесты в настоящих браузерах (Chromium, Firefox, WebKit), элементы ждёт сам.",
        "Gerçek tarayıcılarda (Chromium, Firefox, WebKit) test eder, öğeleri kendisi bekler.",
      ),
      l(
        "A trace viewer and codegen help you write and debug tests.",
        "Trace viewer və codegen testləri yazmağa və debug etməyə kömək edir.",
        "Trace viewer и codegen помогают писать и отлаживать тесты.",
        "Trace viewer ve codegen test yazmaya ve hata ayıklamaya yardım eder.",
      ),
    ],
    cons: [
      l(
        "Slower than unit tests, and CI has to install the browsers.",
        "Unit testlərdən yavaşdır, CI brauzerləri quraşdırmalıdır.",
        "Медленнее юнит-тестов, а CI должен устанавливать браузеры.",
        "Birim testlerden yavaş ve CI'ın tarayıcıları kurması gerekir.",
      ),
    ],
  },
  eslint: {
    pros: [
      l(
        "The standard linter, with plugins for every framework.",
        "Standart linter, hər framework üçün plugin-i var.",
        "Стандартный линтер с плагинами для любого фреймворка.",
        "Standart linter, her framework için eklentisi var.",
      ),
      l(
        "Catches bugs, not just style.",
        "Yalnız stili yox, bug-ları da tutur.",
        "Ловит баги, а не только стиль.",
        "Yalnızca stili değil, hataları da yakalar.",
      ),
    ],
    cons: [
      l(
        "Config and plugins need upkeep, and it is slower than Biome on big projects.",
        "Config və plugin-lər qayğı tələb edir; böyük layihələrdə Biome-dan yavaşdır.",
        "Конфиг и плагины требуют поддержки; на больших проектах медленнее Biome.",
        "Config ve eklentiler bakım ister; büyük projelerde Biome'dan yavaştır.",
      ),
    ],
  },
  prettier: {
    pros: [
      l(
        "One formatting style for everyone: no debates in code review.",
        "Hamı üçün bir format stili: code review-da mübahisə yoxdur.",
        "Один стиль форматирования для всех: никаких споров на ревью.",
        "Herkes için tek bir biçim stili: code review'da tartışma yok.",
      ),
      l(
        "Formats JS, TS, CSS, HTML, Markdown and more.",
        "JS, TS, CSS, HTML, Markdown və digərlərini formatlayır.",
        "Форматирует JS, TS, CSS, HTML, Markdown и не только.",
        "JS, TS, CSS, HTML, Markdown ve daha fazlasını biçimlendirir.",
      ),
    ],
    cons: [
      l(
        "Few options by design: you take its style.",
        "Qəsdən az seçim var: onun stilini qəbul edirsən.",
        "Мало настроек намеренно: принимаете его стиль.",
        "Bilerek az seçenek var: onun stilini kabul edersin.",
      ),
    ],
  },
  biome: {
    pros: [
      l(
        "Linter and formatter in one fast tool, with one config.",
        "Linter və formatter bir sürətli alətdə, bir config ilə.",
        "Линтер и форматтер в одном быстром инструменте с одним конфигом.",
        "Linter ve formatter tek hızlı araçta, tek config ile.",
      ),
      l(
        "Formatting compatible with Prettier.",
        "Prettier ilə uyğun formatlama.",
        "Форматирование, совместимое с Prettier.",
        "Prettier ile uyumlu biçimlendirme.",
      ),
    ],
    cons: [
      l(
        "Fewer rules and framework plugins than ESLint.",
        "ESLint-dən az qayda və framework plugin-i.",
        "Меньше правил и плагинов для фреймворков, чем у ESLint.",
        "ESLint'ten daha az kural ve framework eklentisi.",
      ),
    ],
  },
  "husky-lint-staged": {
    pros: [
      l(
        "Lints and formats your changes before each commit.",
        "Hər commit-dən əvvəl dəyişikliklərini lint edir və formatlayır.",
        "Линтит и форматирует изменения перед каждым коммитом.",
        "Her commit'ten önce değişikliklerini lint'ler ve biçimlendirir.",
      ),
      l(
        "Checks only the staged files, so it stays fast.",
        "Yalnız stage olunmuş faylları yoxlayır, ona görə sürətli qalır.",
        "Проверяет только застейдженные файлы, поэтому быстро.",
        "Yalnızca stage'lenmiş dosyaları kontrol eder, bu yüzden hızlı kalır.",
      ),
    ],
    cons: [
      l(
        "Hooks can be skipped with --no-verify, so CI still needs the checks.",
        "Hook-lar --no-verify ilə ötürülə bilər, ona görə yoxlamalar CI-da da lazımdır.",
        "Хуки можно пропустить через --no-verify, так что проверки всё равно нужны в CI.",
        "Hook'lar --no-verify ile atlanabilir, bu yüzden kontroller CI'da da gerekir.",
      ),
    ],
  },
  seo: {
    pros: [
      l(
        "Meta and Open Graph tags, canonical URL, JSON-LD, robots.txt and sitemap.xml ready.",
        "Meta və Open Graph teqləri, canonical URL, JSON-LD, robots.txt və sitemap.xml hazırdır.",
        "Готовы мета- и Open Graph-теги, canonical URL, JSON-LD, robots.txt и sitemap.xml.",
        "Meta ve Open Graph etiketleri, canonical URL, JSON-LD, robots.txt ve sitemap.xml hazır.",
      ),
      l(
        "Shared links get a proper title, description and preview.",
        "Paylaşılan linklər düzgün başlıq, təsvir və önizləmə alır.",
        "Ссылки при шеринге получают нормальный заголовок, описание и превью.",
        "Paylaşılan linkler düzgün başlık, açıklama ve önizleme alır.",
      ),
    ],
    cons: [
      l(
        "Set your real site URL and page texts before launch.",
        "Yayımdan əvvəl saytın real URL-ini və səhifə mətnlərini yaz.",
        "Перед запуском укажите настоящий URL сайта и тексты страниц.",
        "Yayından önce sitenin gerçek URL'ini ve sayfa metinlerini gir.",
      ),
      l(
        "In an SPA, crawlers that don't run JavaScript see only the static HTML.",
        "SPA-da JavaScript işlətməyən crawler-lər yalnız statik HTML-i görür.",
        "В SPA краулеры без JavaScript видят только статический HTML.",
        "SPA'da JavaScript çalıştırmayan tarayıcı botları yalnızca statik HTML'i görür.",
      ),
    ],
  },
  aio: {
    pros: [
      l(
        "llms.txt gives AI assistants a summary of your site.",
        "llms.txt AI assistentlərə saytının xülasəsini verir.",
        "llms.txt даёт ИИ-ассистентам краткое описание сайта.",
        "llms.txt yapay zekâ asistanlarına sitenin özetini verir.",
      ),
      l(
        "Lets AI search crawlers in while opting out of training crawlers.",
        "AI axtarış crawler-lərinə icazə verir, təlim crawler-lərindən imtina edir.",
        "Пускает краулеры ИИ-поиска и отказывает краулерам для обучения.",
        "Yapay zekâ arama botlarına izin verir, eğitim botlarını reddeder.",
      ),
    ],
    cons: [
      l(
        "New conventions: not every AI service follows llms.txt or robots rules.",
        "Yeni qaydalardır: hər AI xidməti llms.txt və ya robots qaydalarına əməl etmir.",
        "Новые соглашения: не каждый ИИ-сервис соблюдает llms.txt или правила robots.",
        "Yeni kurallar: her yapay zekâ hizmeti llms.txt veya robots kurallarına uymaz.",
      ),
    ],
  },
  turborepo: {
    pros: [
      l(
        "Caches task results, so repeated builds and tests finish almost at once.",
        "Tapşırıq nəticələrini keşləyir, təkrar build və testlər demək olar ki, dərhal bitir.",
        "Кэширует результаты задач: повторные сборки и тесты завершаются почти мгновенно.",
        "Görev sonuçlarını önbelleğe alır, tekrar eden build ve testler neredeyse anında biter.",
      ),
      l(
        "packages/ is ready for code shared between apps.",
        "packages/ tətbiqlər arasında paylaşılan kod üçün hazırdır.",
        "packages/ готов для кода, общего для приложений.",
        "packages/ uygulamalar arasında paylaşılan kod için hazır.",
      ),
    ],
    cons: [
      l(
        "An extra layer while there is only one app.",
        "Tək tətbiq olduğu müddətdə əlavə qatdır.",
        "Лишний слой, пока приложение одно.",
        "Tek bir uygulama varken fazladan bir katman.",
      ),
    ],
  },
  "module-federation": {
    pros: [
      l(
        "Teams build and deploy parts of the UI on their own; the host loads them at runtime.",
        "Komandalar UI hissələrini ayrıca build və deploy edir; host onları icra zamanı yükləyir.",
        "Команды собирают и выкладывают части UI отдельно; host загружает их во время работы.",
        "Ekipler UI parçalarını ayrı ayrı derleyip yayınlar; host onları çalışma anında yükler.",
      ),
      l(
        "Shared packages such as React load once.",
        "React kimi ortaq paketlər bir dəfə yüklənir.",
        "Общие пакеты вроде React загружаются один раз.",
        "React gibi ortak paketler bir kez yüklenir.",
      ),
    ],
    cons: [
      l(
        "More moving parts: versions must stay compatible, and a remote that is down breaks its part.",
        "Daha çox hərəkətli hissə: versiyalar uyğun qalmalıdır, işləməyən remote öz hissəsini sındırır.",
        "Больше движущихся частей: версии должны быть совместимы, упавший remote ломает свою часть.",
        "Daha çok hareketli parça: sürümler uyumlu kalmalı, çalışmayan bir remote kendi kısmını bozar.",
      ),
    ],
  },
  "github-actions": {
    pros: [
      l(
        "Lint, typecheck, tests and build run on every push and pull request.",
        "Hər push və pull request-də lint, typecheck, testlər və build işləyir.",
        "Линт, проверка типов, тесты и сборка на каждый push и pull request.",
        "Her push ve pull request'te lint, tip kontrolü, testler ve build çalışır.",
      ),
      l(
        "Free for public repositories, with free minutes for private ones.",
        "Açıq repository-lər üçün pulsuzdur, gizlilər üçün pulsuz dəqiqələr var.",
        "Бесплатно для публичных репозиториев, для приватных есть бесплатные минуты.",
        "Açık depolar için ücretsiz, gizli depolar için ücretsiz dakikalar var.",
      ),
    ],
    cons: [
      l(
        "Runs only on GitHub.",
        "Yalnız GitHub-da işləyir.",
        "Работает только на GitHub.",
        "Yalnızca GitHub'da çalışır.",
      ),
    ],
  },
  editorconfig: {
    pros: [
      l(
        "Same indentation and line endings in every editor.",
        "Hər editorda eyni girinti və sətir sonları.",
        "Одинаковые отступы и окончания строк в любом редакторе.",
        "Her editörde aynı girinti ve satır sonları.",
      ),
      l(
        "One small file that most editors read.",
        "Əksər editorların oxuduğu bir kiçik fayl.",
        "Один маленький файл, который читает большинство редакторов.",
        "Çoğu editörün okuduğu tek küçük bir dosya.",
      ),
    ],
    cons: [
      l(
        "Covers whitespace only; formatting still needs Prettier or Biome.",
        "Yalnız boşluqları əhatə edir; formatlama üçün yenə Prettier və ya Biome lazımdır.",
        "Только пробелы и отступы; для форматирования всё равно нужен Prettier или Biome.",
        "Yalnızca boşlukları kapsar; biçimlendirme için yine Prettier veya Biome gerekir.",
      ),
    ],
  },
  license: {
    pros: [
      l(
        "Others may use, change and share the code with almost no conditions.",
        "Başqaları kodu demək olar ki, şərtsiz istifadə edə, dəyişə və paylaşa bilər.",
        "Другие могут использовать, менять и распространять код почти без условий.",
        "Başkaları kodu neredeyse hiçbir koşul olmadan kullanabilir, değiştirebilir ve paylaşabilir.",
      ),
      l(
        "The terms are clear from the first commit.",
        "Şərtlər ilk commit-dən aydındır.",
        "Условия понятны с первого коммита.",
        "Koşullar ilk commit'ten itibaren net.",
      ),
    ],
    cons: [
      l(
        "Anyone, competitors included, may reuse the code commercially.",
        "Rəqiblər də daxil olmaqla, hər kəs kodu kommersiya məqsədilə istifadə edə bilər.",
        "Кто угодно, включая конкурентов, может использовать код в коммерческих целях.",
        "Rakipler dahil herkes kodu ticari olarak kullanabilir.",
      ),
    ],
  },
  pwa: {
    pros: [
      l(
        "Installable, with its own icon and window.",
        "Quraşdırıla bilir, öz ikonu və pəncərəsi olur.",
        "Устанавливается, со своей иконкой и окном.",
        "Kurulabilir, kendi simgesi ve penceresi olur.",
      ),
      l(
        "Opens offline from the cached app.",
        "Keşlənmiş tətbiqdən oflayn açılır.",
        "Открывается офлайн из кэша.",
        "Önbellekteki uygulamadan çevrimdışı açılır.",
      ),
    ],
    cons: [
      l(
        "Caching makes updates subtle: people may see the old version until a reload.",
        "Keş yeniləmələri çətinləşdirir: istifadəçi yenidən yükləyənə qədər köhnə versiyanı görə bilər.",
        "Кэш усложняет обновления: пользователь может видеть старую версию до перезагрузки.",
        "Önbellek güncellemeleri zorlaştırır: kullanıcı yenileyene kadar eski sürümü görebilir.",
      ),
      l(
        "Safari and iOS support less than Chromium browsers.",
        "Safari və iOS Chromium brauzerlərindən az dəstəkləyir.",
        "Safari и iOS поддерживают меньше, чем браузеры на Chromium.",
        "Safari ve iOS, Chromium tarayıcılarından daha az destekler.",
      ),
    ],
  },
  storybook: {
    pros: [
      l(
        "Build and review each component on its own, in every state.",
        "Hər komponenti ayrıca, bütün halları ilə qur və yoxla.",
        "Разрабатывайте и проверяйте каждый компонент отдельно во всех состояниях.",
        "Her bileşeni tek başına, tüm durumlarıyla geliştir ve incele.",
      ),
      l(
        "Doubles as living documentation of your UI.",
        "UI-ın canlı sənədi kimi də işləyir.",
        "Заодно служит живой документацией UI.",
        "UI'ın canlı dokümantasyonu olarak da işe yarar.",
      ),
    ],
    cons: [
      l(
        "A second dev server and many packages to keep up to date.",
        "İkinci dev server və yenilənməli çoxlu paket.",
        "Второй dev-сервер и много пакетов, которые нужно обновлять.",
        "İkinci bir dev sunucusu ve güncel tutulacak çok sayıda paket.",
      ),
    ],
  },
  express: {
    pros: [
      l(
        "Minimal and widely known, with middleware for almost anything.",
        "Minimal və geniş tanınır, demək olar ki, hər şey üçün middleware var.",
        "Минималистичный и всем известный, middleware почти для всего.",
        "Minimal ve yaygın biliniyor, neredeyse her şey için middleware var.",
      ),
      l(
        "Express 5 passes errors from async handlers on for you.",
        "Express 5 async handler-lərin xətalarını özü ötürür.",
        "Express 5 сам передаёт ошибки из async-обработчиков.",
        "Express 5, async handler'lardaki hataları kendisi iletir.",
      ),
    ],
    cons: [
      l(
        "Little structure: organizing a large API is up to you.",
        "Az struktur: böyük API-ni təşkil etmək sənin öhdəndədir.",
        "Мало структуры: организация большого API на вас.",
        "Az yapı: büyük bir API'yi düzenlemek sana kalmış.",
      ),
    ],
  },
  nestjs: {
    pros: [
      l(
        "Modules, controllers, services and dependency injection give a large API clear structure.",
        "Modullar, controller-lər, service-lər və DI böyük API-yə aydın struktur verir.",
        "Модули, контроллеры, сервисы и DI дают большому API ясную структуру.",
        "Modüller, controller'lar, service'ler ve DI büyük bir API'ye net bir yapı verir.",
      ),
      l(
        "Official packages for validation, OpenAPI, auth and more.",
        "Validasiya, OpenAPI, auth və s. üçün rəsmi paketlər.",
        "Официальные пакеты для валидации, OpenAPI, авторизации и не только.",
        "Doğrulama, OpenAPI, auth ve daha fazlası için resmî paketler.",
      ),
    ],
    cons: [
      l(
        "More code and concepts than Express, with decorators everywhere.",
        "Express-dən çox kod və anlayış, hər yerdə decorator-lar.",
        "Больше кода и понятий, чем в Express, декораторы повсюду.",
        "Express'ten daha fazla kod ve kavram, her yerde decorator'lar.",
      ),
    ],
  },
  mongodb: {
    pros: [
      l(
        "Flexible documents: changing their shape needs no migration.",
        "Çevik sənədlər: strukturu dəyişmək üçün migrasiya lazım deyil.",
        "Гибкие документы: менять структуру можно без миграций.",
        "Esnek belgeler: yapıyı değiştirmek için migration gerekmez.",
      ),
      l(
        "Mongoose models validate data before it is saved.",
        "Mongoose modelləri datanı saxlamazdan əvvəl yoxlayır.",
        "Модели Mongoose проверяют данные перед сохранением.",
        "Mongoose modelleri veriyi kaydetmeden önce doğrular.",
      ),
    ],
    cons: [
      l(
        "Relations and constraints are weaker than in SQL databases.",
        "Əlaqələr və məhdudiyyətlər SQL bazalarından zəifdir.",
        "Связи и ограничения слабее, чем в SQL-базах.",
        "İlişkiler ve kısıtlamalar SQL veritabanlarından zayıf.",
      ),
    ],
  },
  drizzle: {
    pros: [
      l(
        "SQL-like, fully typed queries, with types inferred from the schema.",
        "SQL-ə bənzər, tam tiplənmiş sorğular; tiplər sxemdən çıxarılır.",
        "Похожие на SQL, полностью типизированные запросы; типы выводятся из схемы.",
        "SQL'e benzeyen, tamamen tipli sorgular; tipler şemadan çıkarılır.",
      ),
      l(
        "Light: no separate query engine, and migrations with Drizzle Kit.",
        "Yüngüldür: ayrıca query engine yoxdur, migrasiyalar Drizzle Kit ilə.",
        "Лёгкий: без отдельного движка запросов, миграции через Drizzle Kit.",
        "Hafif: ayrı bir sorgu motoru yok, migration'lar Drizzle Kit ile.",
      ),
    ],
    cons: [
      l(
        "Not 1.0 yet, so some APIs may still change.",
        "Hələ 1.0 deyil, bəzi API-lər dəyişə bilər.",
        "Ещё не 1.0, некоторые API могут измениться.",
        "Henüz 1.0 değil, bazı API'ler değişebilir.",
      ),
      l(
        "PostgreSQL has to run somewhere (docker-compose is included).",
        "PostgreSQL harasa işləməlidir (docker-compose daxildir).",
        "PostgreSQL где-то должен работать (docker-compose в комплекте).",
        "PostgreSQL bir yerde çalışmalı (docker-compose dahil).",
      ),
    ],
  },
  "better-auth": {
    pros: [
      l(
        "Users and sessions live in your own database: no per-user fees.",
        "İstifadəçilər və sessiyalar öz bazandadır: istifadəçi başına ödəniş yoxdur.",
        "Пользователи и сессии в вашей базе: без оплаты за пользователя.",
        "Kullanıcılar ve oturumlar kendi veritabanında: kullanıcı başına ücret yok.",
      ),
      l(
        "Email and password, social sign-in, and plugins such as 2FA and passkeys.",
        "Email və şifrə, sosial giriş, 2FA və passkey kimi plugin-lər.",
        "Email и пароль, вход через соцсети и плагины вроде 2FA и passkeys.",
        "E-posta ve şifre, sosyal giriş ve 2FA, passkey gibi eklentiler.",
      ),
    ],
    cons: [
      l(
        "You run and secure it: secrets, email delivery and updates are yours.",
        "İşlətmək və qorumaq sənin işindir: secret-lər, email göndərmə və yeniləmələr.",
        "Запуск и защита на вас: секреты, отправка писем и обновления.",
        "Çalıştırmak ve güvenliğini sağlamak sende: secret'lar, e-posta gönderimi ve güncellemeler.",
      ),
    ],
  },
  sentry: {
    pros: [
      l(
        "Errors with stack traces, browser details and the steps that led to them.",
        "Stack trace, brauzer məlumatı və xətaya aparan addımlarla birlikdə xətalar.",
        "Ошибки со стектрейсом, данными браузера и шагами, которые к ним привели.",
        "Stack trace, tarayıcı bilgisi ve hataya götüren adımlarla birlikte hatalar.",
      ),
      l(
        "Performance tracing in the same tool.",
        "Performans izləmə eyni alətdə.",
        "Трассировка производительности в том же инструменте.",
        "Performans izleme aynı araçta.",
      ),
    ],
    cons: [
      l(
        "Paid beyond the free tier, and you must watch what personal data is sent.",
        "Pulsuz limitdən sonra ödənişlidir; hansı şəxsi datanın göndərildiyinə diqqət etməlisən.",
        "Платно сверх бесплатного лимита; нужно следить, какие личные данные уходят.",
        "Ücretsiz katmanın ötesinde ücretli; hangi kişisel verinin gönderildiğine dikkat etmelisin.",
      ),
    ],
  },
  matomo: {
    pros: [
      l(
        "Open source and self-hostable: the data stays on your server.",
        "Açıq mənbəlidir, öz serverində qurula bilər: data səndə qalır.",
        "Открытый код, можно развернуть у себя: данные остаются на вашем сервере.",
        "Açık kaynak, kendi sunucunda kurulabilir: veri sende kalır.",
      ),
      l(
        "Full analytics: goals, funnels and many reports.",
        "Tam analitika: məqsədlər, funnel-lər və çoxlu hesabat.",
        "Полноценная аналитика: цели, воронки и множество отчётов.",
        "Tam analitik: hedefler, huniler ve çok sayıda rapor.",
      ),
    ],
    cons: [
      l(
        "Self-hosting means running a server; Matomo Cloud is paid.",
        "Öz serverində qurmaq server idarə etmək deməkdir; Matomo Cloud ödənişlidir.",
        "Свой хостинг — это свой сервер; Matomo Cloud платный.",
        "Kendi sunucunda barındırmak bir sunucu yönetmek demek; Matomo Cloud ücretli.",
      ),
      l(
        "Uses cookies unless you turn them off, which may need a consent banner.",
        "Söndürməsən cookie istifadə edir, bu da razılıq banneri tələb edə bilər.",
        "Использует cookie, если их не отключить, а это может потребовать баннер согласия.",
        "Kapatmazsan çerez kullanır, bu da onay banner'ı gerektirebilir.",
      ),
    ],
  },
  plausible: {
    pros: [
      l(
        "No cookies and a tiny script.",
        "Cookie yoxdur, skript çox kiçikdir.",
        "Без cookie и с крошечным скриптом.",
        "Çerez yok, betik çok küçük.",
      ),
      l(
        "A simple one-page dashboard.",
        "Sadə, bir səhifəlik panel.",
        "Простой дашборд на одну страницу.",
        "Basit, tek sayfalık bir panel.",
      ),
    ],
    cons: [
      l(
        "The hosted service is paid; the free Community Edition is self-hosted.",
        "Hostinqli xidmət ödənişlidir; pulsuz Community Edition-u özün qurursan.",
        "Хостинг платный; бесплатную Community Edition разворачиваете сами.",
        "Barındırılan hizmet ücretli; ücretsiz Community Edition'ı kendin kurarsın.",
      ),
      l(
        "Fewer reports than Matomo.",
        "Matomo-dan az hesabat.",
        "Меньше отчётов, чем у Matomo.",
        "Matomo'dan daha az rapor.",
      ),
    ],
  },
  umami: {
    pros: [
      l(
        "Open source, simple and without cookies.",
        "Açıq mənbəli, sadə və cookie-siz.",
        "Открытый код, просто и без cookie.",
        "Açık kaynak, basit ve çerezsiz.",
      ),
      l(
        "Umami Cloud has a free plan, or you host it yourself.",
        "Umami Cloud-un pulsuz planı var, ya da özün qura bilərsən.",
        "У Umami Cloud есть бесплатный план, или разверните у себя.",
        "Umami Cloud'un ücretsiz planı var ya da kendin barındırabilirsin.",
      ),
    ],
    cons: [
      l(
        "Fewer reports than full analytics suites.",
        "Tam analitika paketlərindən az hesabat.",
        "Меньше отчётов, чем у полноценных систем аналитики.",
        "Tam analitik paketlerinden daha az rapor.",
      ),
    ],
  },
  "ai-chat": {
    pros: [
      l(
        "Streaming chat in two files: a route on the server and a page with useChat.",
        "İki faylda axınlı chat: serverdə route, useChat ilə səhifə.",
        "Потоковый чат в двух файлах: route на сервере и страница с useChat.",
        "İki dosyada akışlı sohbet: sunucuda route, useChat ile sayfa.",
      ),
      l(
        "The AI SDK swaps models or providers in one line; the key stays on the server.",
        "AI SDK modeli və ya provayderi bir sətirdə dəyişir; açar serverdə qalır.",
        "AI SDK меняет модель или провайдера одной строкой; ключ остаётся на сервере.",
        "AI SDK modeli veya sağlayıcıyı tek satırda değiştirir; anahtar sunucuda kalır.",
      ),
    ],
    cons: [
      l(
        "Needs an Anthropic API key, and every answer is billed per token.",
        "Anthropic API açarı lazımdır və hər cavab token üzrə ödənilir.",
        "Нужен API-ключ Anthropic, и каждый ответ оплачивается по токенам.",
        "Anthropic API anahtarı gerekir ve her yanıt token başına ücretlenir.",
      ),
      l(
        "No sign-in or rate limit: add them before you put it online.",
        "Giriş və limit yoxdur: saytı yayımlamazdan əvvəl əlavə et.",
        "Нет входа и лимитов: добавьте их до публикации.",
        "Giriş veya hız sınırı yok: yayına almadan önce ekleyin.",
      ),
    ],
  },
  vercel: {
    pros: [
      l(
        "Deploys on git push, with a preview URL for every pull request.",
        "git push ilə deploy, hər pull request üçün önizləmə URL-i.",
        "Деплой по git push и превью-URL для каждого pull request.",
        "git push ile deploy, her pull request için önizleme URL'i.",
      ),
      l(
        "Detects the framework and runs server code as functions.",
        "Framework-u özü tanıyır və server kodunu funksiya kimi işlədir.",
        "Сам определяет фреймворк и запускает серверный код как функции.",
        "Framework'ü kendisi algılar ve sunucu kodunu fonksiyon olarak çalıştırır.",
      ),
    ],
    cons: [
      l(
        "The free Hobby plan is for non-commercial use; usage beyond the plan costs extra.",
        "Pulsuz Hobby planı qeyri-kommersiya istifadə üçündür; plandan artıq istifadə əlavə ödənişlidir.",
        "Бесплатный план Hobby — для некоммерческого использования; сверх плана платно.",
        "Ücretsiz Hobby planı ticari olmayan kullanım içindir; plan dışı kullanım ek ücretlidir.",
      ),
    ],
  },
  netlify: {
    pros: [
      l(
        "Deploys from git with previews, plus forms and functions.",
        "git-dən önizləmələrlə deploy, üstəlik formalar və funksiyalar.",
        "Деплой из git с превью, плюс формы и функции.",
        "git'ten önizlemeli deploy, ayrıca formlar ve fonksiyonlar.",
      ),
      l(
        "Build settings and redirects live in netlify.toml.",
        "Build ayarları və redirect-lər netlify.toml-dadır.",
        "Настройки сборки и редиректы — в netlify.toml.",
        "Build ayarları ve yönlendirmeler netlify.toml'da.",
      ),
    ],
    cons: [
      l(
        "Usage beyond the free plan is paid.",
        "Pulsuz plandan artıq istifadə ödənişlidir.",
        "Использование сверх бесплатного плана платное.",
        "Ücretsiz planın ötesindeki kullanım ücretli.",
      ),
    ],
  },
  cloudflare: {
    pros: [
      l(
        "Served from Cloudflare's global network, with a generous free plan.",
        "Cloudflare-in qlobal şəbəkəsindən verilir, pulsuz planı genişdir.",
        "Раздаётся из глобальной сети Cloudflare, щедрый бесплатный план.",
        "Cloudflare'in küresel ağından sunulur, ücretsiz planı cömert.",
      ),
      l(
        "Workers can run server code close to users.",
        "Workers server kodunu istifadəçilərə yaxın işlədə bilir.",
        "Workers могут выполнять серверный код рядом с пользователями.",
        "Workers sunucu kodunu kullanıcılara yakın çalıştırabilir.",
      ),
    ],
    cons: [
      l(
        "Workers aren't full Node.js, so some packages don't run.",
        "Workers tam Node.js deyil, bəzi paketlər işləmir.",
        "Workers — не полноценный Node.js, некоторые пакеты не работают.",
        "Workers tam Node.js değil, bazı paketler çalışmaz.",
      ),
    ],
  },
  docker: {
    pros: [
      l(
        "Runs the same everywhere: your machine, a VPS or any container host.",
        "Hər yerdə eyni işləyir: kompüterində, VPS-də və ya istənilən konteyner hostinqində.",
        "Работает одинаково везде: на вашей машине, VPS или любом хостинге контейнеров.",
        "Her yerde aynı çalışır: bilgisayarında, bir VPS'te veya herhangi bir konteyner sunucusunda.",
      ),
      l(
        "A multi-stage build keeps the image small.",
        "Çoxmərhələli build image-i kiçik saxlayır.",
        "Многоэтапная сборка делает образ маленьким.",
        "Çok aşamalı build imajı küçük tutar.",
      ),
    ],
    cons: [
      l(
        "You run the server: HTTPS, scaling and updates are yours.",
        "Server-i sən idarə edirsən: HTTPS, miqyaslama və yeniləmələr səndədir.",
        "Сервер на вас: HTTPS, масштабирование и обновления.",
        "Sunucuyu sen yönetirsin: HTTPS, ölçekleme ve güncellemeler sende.",
      ),
    ],
  },
  "agents-md": {
    pros: [
      l(
        "One guide that Codex, Cursor, Copilot and other agents read.",
        "Codex, Cursor, Copilot və digər agentlərin oxuduğu bir bələdçi.",
        "Одно руководство, которое читают Codex, Cursor, Copilot и другие агенты.",
        "Codex, Cursor, Copilot ve diğer ajanların okuduğu tek bir rehber.",
      ),
      l(
        "Agents learn your commands and rules, so they guess less.",
        "Agentlər əmrlərini və qaydalarını öyrənir, az təxmin edir.",
        "Агенты узнают ваши команды и правила и меньше гадают.",
        "Ajanlar komutlarını ve kurallarını öğrenir, daha az tahmin eder.",
      ),
    ],
    cons: [
      l(
        "Has to be kept up to date as the project changes.",
        "Layihə dəyişdikcə yenilənməlidir.",
        "Нужно обновлять по мере изменения проекта.",
        "Proje değiştikçe güncel tutulmalı.",
      ),
    ],
  },
  "claude-code": {
    pros: [
      l(
        "CLAUDE.md, permissions and a format hook set up for this stack.",
        "Bu stack üçün hazırlanmış CLAUDE.md, icazələr və format hook-u.",
        "CLAUDE.md, разрешения и хук форматирования, настроенные под этот стек.",
        "Bu stack için ayarlanmış CLAUDE.md, izinler ve biçimlendirme hook'u.",
      ),
      l(
        "MCP servers for the stack's docs and tools.",
        "Stack-in sənədləri və alətləri üçün MCP server-lər.",
        "MCP-серверы для документации и инструментов стека.",
        "Stack'in dokümanları ve araçları için MCP sunucuları.",
      ),
    ],
    cons: [
      l(
        "For Claude Code only; other agents read AGENTS.md.",
        "Yalnız Claude Code üçündür; digər agentlər AGENTS.md oxuyur.",
        "Только для Claude Code; другие агенты читают AGENTS.md.",
        "Yalnızca Claude Code için; diğer ajanlar AGENTS.md okur.",
      ),
    ],
  },
  cursor: {
    pros: [
      l(
        "A project rule written for this stack.",
        "Bu stack üçün yazılmış layihə qaydası.",
        "Правило проекта, написанное под этот стек.",
        "Bu stack için yazılmış bir proje kuralı.",
      ),
      l(
        "MCP servers for the stack's docs and tools.",
        "Stack-in sənədləri və alətləri üçün MCP server-lər.",
        "MCP-серверы для документации и инструментов стека.",
        "Stack'in dokümanları ve araçları için MCP sunucuları.",
      ),
    ],
    cons: [
      l(
        "For Cursor only; other agents read AGENTS.md.",
        "Yalnız Cursor üçündür; digər agentlər AGENTS.md oxuyur.",
        "Только для Cursor; другие агенты читают AGENTS.md.",
        "Yalnızca Cursor için; diğer ajanlar AGENTS.md okur.",
      ),
    ],
  },
  copilot: {
    pros: [
      l(
        "Copilot instructions written for this stack.",
        "Bu stack üçün yazılmış Copilot təlimatları.",
        "Инструкции для Copilot, написанные под этот стек.",
        "Bu stack için yazılmış Copilot talimatları.",
      ),
      l(
        "MCP servers for VS Code.",
        "VS Code üçün MCP server-lər.",
        "MCP-серверы для VS Code.",
        "VS Code için MCP sunucuları.",
      ),
    ],
    cons: [
      l(
        "For GitHub Copilot only; other agents read AGENTS.md.",
        "Yalnız GitHub Copilot üçündür; digər agentlər AGENTS.md oxuyur.",
        "Только для GitHub Copilot; другие агенты читают AGENTS.md.",
        "Yalnızca GitHub Copilot için; diğer ajanlar AGENTS.md okur.",
      ),
    ],
  },
};

/** The module's pros and cons (every module has them; see the test). */
export function getTradeoffs(id: string): Tradeoffs | undefined {
  return tradeoffs[id];
}

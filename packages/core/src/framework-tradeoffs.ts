import type { Tradeoffs } from "./tradeoffs";
import type { FrameworkId, LocalizedText } from "./types";

const l = (en: string, az: string, ru: string, tr: string): LocalizedText => ({
  az,
  en,
  ru,
  tr,
});

/** Why pick a framework and what it costs, for the framework comparison pages. */
export const frameworkTradeoffs: Record<FrameworkId, Tradeoffs> = {
  react: {
    pros: [
      l(
        "The largest ecosystem: a library, an answer and a hire for almost anything.",
        "Ən böyük ekosistem: demək olar hər şey üçün kitabxana, cavab və mütəxəssis var.",
        "Самая большая экосистема: библиотека, ответ и специалист почти на всё.",
        "En büyük ekosistem: neredeyse her şey için kütüphane, cevap ve uzman var.",
      ),
      l(
        "Components are plain functions; hooks hold state and effects.",
        "Komponentlər adi funksiyalardır; state və effektləri hook-lar saxlayır.",
        "Компоненты — обычные функции; состояние и эффекты живут в хуках.",
        "Bileşenler sade fonksiyonlardır; state ve efektleri hook'lar tutar.",
      ),
    ],
    cons: [
      l(
        "Only the view layer: routing, data fetching and the build are your choices.",
        "Yalnız görünüş qatıdır: routing, data və build seçimi sənindir.",
        "Только слой представления: роутинг, данные и сборку выбираете вы.",
        "Sadece görünüm katmanı: yönlendirme, veri ve derleme seçimi senin.",
      ),
    ],
  },
  vue: {
    pros: [
      l(
        "Single-file components keep the template, logic and styles together.",
        "Tək fayllı komponentlər şablonu, məntiqi və stilləri bir yerdə saxlayır.",
        "Однофайловые компоненты держат шаблон, логику и стили вместе.",
        "Tek dosyalı bileşenler şablonu, mantığı ve stilleri bir arada tutar.",
      ),
      l(
        "Easy to learn, with an official router and store (Pinia).",
        "Öyrənmək asandır, rəsmi router və store-u (Pinia) var.",
        "Легко освоить, есть официальные роутер и стор (Pinia).",
        "Öğrenmesi kolay; resmi router ve store'u (Pinia) var.",
      ),
    ],
    cons: [
      l(
        "A smaller ecosystem and job market than React.",
        "Ekosistemi və iş bazarı React-dan kiçikdir.",
        "Экосистема и рынок вакансий меньше, чем у React.",
        "Ekosistemi ve iş piyasası React'tan küçük.",
      ),
    ],
  },
  angular: {
    pros: [
      l(
        "Everything in the box: router, forms, HTTP, testing and the CLI.",
        "Hər şey içindədir: router, formalar, HTTP, testlər və CLI.",
        "Всё в комплекте: роутер, формы, HTTP, тесты и CLI.",
        "Her şey kutuda: router, formlar, HTTP, testler ve CLI.",
      ),
      l(
        "TypeScript and dependency injection suit large teams and codebases.",
        "TypeScript və dependency injection böyük komandalara və layihələrə uyğundur.",
        "TypeScript и внедрение зависимостей подходят большим командам и кодовым базам.",
        "TypeScript ve dependency injection büyük ekiplere ve projelere uygun.",
      ),
    ],
    cons: [
      l(
        "The most concepts to learn, and more code for a small app.",
        "Öyrəniləcək anlayış ən çoxdur, kiçik app üçün daha çox kod yazılır.",
        "Больше всего концепций, и больше кода для маленького приложения.",
        "Öğrenilecek en çok kavram onda; küçük uygulama için daha fazla kod.",
      ),
    ],
  },
  svelte: {
    pros: [
      l(
        "A compiler: little runtime, small bundles and fast updates.",
        "Kompilyatordur: runtime azdır, bundle kiçik, yenilənmə sürətlidir.",
        "Это компилятор: маленький рантайм, небольшие бандлы и быстрые обновления.",
        "Bir derleyici: küçük runtime, küçük paketler ve hızlı güncellemeler.",
      ),
      l(
        "Runes ($state, $derived) keep reactivity close to plain JavaScript.",
        "Rune-lar ($state, $derived) reaktivliyi adi JavaScript-ə yaxın saxlayır.",
        "Руны ($state, $derived) делают реактивность близкой к обычному JavaScript.",
        "Rune'lar ($state, $derived) reaktiviteyi sade JavaScript'e yakın tutar.",
      ),
    ],
    cons: [
      l(
        "A smaller ecosystem, with fewer ready-made component libraries.",
        "Ekosistemi kiçikdir, hazır komponent kitabxanaları azdır.",
        "Экосистема меньше, готовых библиотек компонентов мало.",
        "Ekosistemi küçük, hazır bileşen kütüphanesi az.",
      ),
    ],
  },
  solid: {
    pros: [
      l(
        "Fine-grained signals update only what changed, with no virtual DOM.",
        "Siqnallar yalnız dəyişən yeri yeniləyir, virtual DOM yoxdur.",
        "Сигналы обновляют только изменившееся, без виртуального DOM.",
        "Sinyaller yalnızca değişeni günceller, sanal DOM yok.",
      ),
      l(
        "JSX that reads like React, near the top of performance benchmarks.",
        "React-a bənzəyən JSX, performans testlərində ən öndə gələnlərdəndir.",
        "JSX как в React и одни из лучших результатов в бенчмарках.",
        "React'a benzeyen JSX; performans testlerinde en öndekilerden.",
      ),
    ],
    cons: [
      l(
        "A small ecosystem, and components run once, unlike React's.",
        "Ekosistemi kiçikdir, komponentlər React-dakından fərqli olaraq bir dəfə işləyir.",
        "Маленькая экосистема, и компоненты выполняются один раз, не как в React.",
        "Ekosistemi küçük; bileşenler React'takinden farklı olarak bir kez çalışır.",
      ),
    ],
  },
  preact: {
    pros: [
      l(
        "React's API in about 4 kB.",
        "Təxminən 4 kB-da React API-si.",
        "API React примерно в 4 КБ.",
        "Yaklaşık 4 kB'ta React API'si.",
      ),
      l(
        "Most React libraries work through preact/compat.",
        "React kitabxanalarının çoxu preact/compat ilə işləyir.",
        "Большинство библиотек React работает через preact/compat.",
        "React kütüphanelerinin çoğu preact/compat ile çalışır.",
      ),
    ],
    cons: [
      l(
        "Some React libraries need compat tweaks or don't work at all.",
        "Bəzi React kitabxanaları compat ilə düzəliş istəyir və ya heç işləmir.",
        "Некоторым библиотекам React нужны доработки через compat, а некоторые не работают.",
        "Bazı React kütüphaneleri compat ayarı ister ya da hiç çalışmaz.",
      ),
    ],
  },
  next: {
    pros: [
      l(
        "Server rendering, static pages and API routes in one React app.",
        "Server rendering, statik səhifələr və API route-ları bir React app-də.",
        "Серверный рендеринг, статические страницы и API-роуты в одном React-приложении.",
        "Sunucu render, statik sayfalar ve API route'ları tek React uygulamasında.",
      ),
      l(
        "Images, fonts and caching built in, and first-class on Vercel.",
        "Şəkillər, şriftlər və keşləmə daxilindədir, Vercel-də ən yaxşı işləyir.",
        "Изображения, шрифты и кэширование встроены; лучше всего работает на Vercel.",
        "Görseller, fontlar ve önbellek dahili; Vercel'de en iyi şekilde çalışır.",
      ),
    ],
    cons: [
      l(
        "Server components and caching rules take time to learn.",
        "Server komponentləri və keşləmə qaydalarını öyrənmək vaxt aparır.",
        "Серверные компоненты и правила кэширования требуют времени на изучение.",
        "Sunucu bileşenleri ve önbellek kurallarını öğrenmek zaman alır.",
      ),
    ],
  },
  nuxt: {
    pros: [
      l(
        "Vue with server rendering, file-based routing and auto-imports.",
        "Server rendering, fayl əsaslı routing və auto-import ilə Vue.",
        "Vue с серверным рендерингом, файловым роутингом и автоимпортами.",
        "Sunucu render, dosya tabanlı yönlendirme ve otomatik import ile Vue.",
      ),
      l(
        "Server routes run on Nitro, which deploys almost anywhere.",
        "Server route-ları Nitro-da işləyir, demək olar hər yerə deploy olunur.",
        "Серверные роуты работают на Nitro, который деплоится почти куда угодно.",
        "Sunucu route'ları Nitro'da çalışır; neredeyse her yere deploy edilir.",
      ),
    ],
    cons: [
      l(
        "Auto-imports and conventions can hide where things come from.",
        "Auto-import və konvensiyalar nəyin haradan gəldiyini gizlədə bilər.",
        "Автоимпорты и соглашения могут скрывать, откуда что берётся.",
        "Otomatik import ve kurallar neyin nereden geldiğini gizleyebilir.",
      ),
    ],
  },
  sveltekit: {
    pros: [
      l(
        "Svelte with routing, server load functions and form actions.",
        "Routing, server load funksiyaları və form action-ları ilə Svelte.",
        "Svelte с роутингом, серверными load-функциями и form actions.",
        "Yönlendirme, sunucu load fonksiyonları ve form action'ları ile Svelte.",
      ),
      l(
        "Adapters build for Node, static hosting, Vercel, Netlify or Cloudflare.",
        "Adapterlər Node, statik hosting, Vercel, Netlify və ya Cloudflare üçün build edir.",
        "Адаптеры собирают под Node, статический хостинг, Vercel, Netlify или Cloudflare.",
        "Adaptörler Node, statik barındırma, Vercel, Netlify ya da Cloudflare için derler.",
      ),
    ],
    cons: [
      l(
        "A smaller ecosystem than Next.js or Nuxt.",
        "Ekosistemi Next.js və Nuxt-dan kiçikdir.",
        "Экосистема меньше, чем у Next.js или Nuxt.",
        "Ekosistemi Next.js ve Nuxt'tan küçük.",
      ),
    ],
  },
  astro: {
    pros: [
      l(
        "Ships no JavaScript by default, so content sites load fast.",
        "Default olaraq JavaScript göndərmir, ona görə kontent saytları sürətli açılır.",
        "По умолчанию не отправляет JavaScript, поэтому контентные сайты грузятся быстро.",
        "Varsayılan olarak JavaScript göndermez; içerik siteleri hızlı açılır.",
      ),
      l(
        "Add React, Vue or Svelte islands only where a page needs them.",
        "React, Vue və ya Svelte adalarını yalnız lazım olan yerə əlavə edirsən.",
        "Острова React, Vue или Svelte добавляются только там, где они нужны.",
        "React, Vue ya da Svelte adalarını yalnızca gereken yere eklersin.",
      ),
    ],
    cons: [
      l(
        "Made for content sites; app-heavy UIs fit Next.js or SvelteKit better.",
        "Kontent saytları üçündür; tətbiq kimi UI-lar Next.js və ya SvelteKit-ə daha uyğundur.",
        "Создан для контентных сайтов; сложным приложениям лучше подходят Next.js или SvelteKit.",
        "İçerik siteleri için; uygulama ağırlıklı arayüzlere Next.js ya da SvelteKit daha uygun.",
      ),
    ],
  },
};

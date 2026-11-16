export const plannedFeatures = {
  profile: {
    title: "Личный кабинет",
    description: "Профиль, вход и личные настройки ещё разрабатываются.",
    tag: "ПРОФИЛЬ",
    meme: {
      src: "/signal/work-profile-v2.webp",
      alt: "Рыжий кот с инструментами ждёт у запертой двери",
      label: "ОЧЕРЕДЬ В ЛИЧНЫЙ КАБИНЕТ",
      caption: "Ждём, когда {developer} всё починит.",
      neutralCaption: "Ждём, когда команда всё починит.",
    },
  },
  reviews: {
    title: "Авторские обзоры",
    description: "Готовим публикации, чтение и редактор обзоров.",
    tag: "ЖУРНАЛ",
    meme: {
      src: "/signal/work-reviews-v2.webp",
      alt: "Капибара в очках ждёт перед пустым листом и чашкой чая",
      label: "РЕДАКЦИЯ В РЕЖИМЕ ОЖИДАНИЯ",
      caption: "{developer}, обзор сам себя не напишет.",
      neutralCaption: "Обзор сам себя не напишет. Ждём редакцию.",
    },
  },
  ratings: {
    title: "Оценки обзоров",
    description: "Скоро здесь можно будет оценивать полезность материалов.",
    tag: "ОЦЕНКИ",
    meme: {
      src: "/signal/work-ratings-v2.webp",
      alt: "Енот-судья держит красную табличку со звездой",
      label: "ЭКСПЕРТНАЯ КОМИССИЯ",
      caption: "{developer} чинит оценки. Пока пять лап из пяти.",
      neutralCaption: "Оценки готовятся. Пока пять лап из пяти.",
    },
  },
  moderation: {
    title: "Модерация",
    description: "Панель управления публикациями находится в разработке.",
    tag: "МОДЕРАЦИЯ",
    meme: {
      src: "/signal/work-moderation-v2.webp",
      alt: "Серьёзный пингвин в красном жилете охраняет стол модерации",
      label: "НА ПОСТУ БЕЗ ВЫХОДНЫХ",
      caption: "{developer}, запускай модерацию. Я уже на посту.",
      neutralCaption: "Модерация ещё готовится. Я уже на посту.",
    },
  },
  categories: {
    title: "Категории устройств",
    description:
      "Разделение каталога по категориям появится на следующем этапе.",
    tag: "КАТАЛОГ",
    meme: {
      src: "/signal/work-categories-v2.webp",
      alt: "Хомяк сортирует провода и компьютерные мыши по красным коробкам",
      label: "ОТДЕЛ БОРЬБЫ С ХАОСОМ",
      caption: "{developer} раскладывает всё по полочкам.",
      neutralCaption: "Раскладываем всё по полочкам. Даже хомяка.",
    },
  },
} as const;
export type PlannedFeature = keyof typeof plannedFeatures;
export function featureMemeCaption(
  feature: PlannedFeature,
  developerName: string | null,
) {
  const meme = plannedFeatures[feature].meme;
  return developerName === null
    ? meme.neutralCaption
    : meme.caption.replaceAll("{developer}", developerName);
}

const aliases: Record<string, PlannedFeature> = {
  login: "profile",
  register: "profile",
  workspace: "reviews",
  review: "reviews",
  "admin-reviews": "moderation",
  "admin-devices": "profile",
};
export function resolvePlannedFeature(
  section: string,
): PlannedFeature | undefined {
  if (Object.hasOwn(plannedFeatures, section)) return section as PlannedFeature;
  return Object.hasOwn(aliases, section) ? aliases[section] : undefined;
}
export function availableActions(writesEnabled: boolean) {
  return [
    {
      href: "/devices",
      title: "Каталог устройств",
      description: "Найти модель и посмотреть характеристики",
      icon: "devices" as const,
    },
    ...(writesEnabled
      ? [
          {
            href: "/devices/new",
            title: "Добавить устройство",
            description: "Создать запись в каталоге",
            icon: "plus" as const,
          },
        ]
      : []),
    {
      href: "/devices?mode=edit",
      title: writesEnabled ? "Изменить устройство" : "Посмотреть устройство",
      description: writesEnabled
        ? "Выбрать запись для редактирования"
        : "Открыть сведения о модели",
      icon: "edit" as const,
    },
  ];
}

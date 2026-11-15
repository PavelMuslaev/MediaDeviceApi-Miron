export const plannedFeatures = {
  profile: {
    title: "Личный кабинет",
    description: "Профиль, вход и личные настройки ещё разрабатываются.",
    tag: "ПРОФИЛЬ",
  },
  reviews: {
    title: "Авторские обзоры",
    description: "Готовим публикации, чтение и редактор обзоров.",
    tag: "ЖУРНАЛ",
  },
  ratings: {
    title: "Оценки обзоров",
    description: "Скоро здесь можно будет оценивать полезность материалов.",
    tag: "ОЦЕНКИ",
  },
  moderation: {
    title: "Модерация",
    description: "Панель управления публикациями находится в разработке.",
    tag: "МОДЕРАЦИЯ",
  },
  categories: {
    title: "Категории устройств",
    description:
      "Разделение каталога по категориям появится на следующем этапе.",
    tag: "КАТАЛОГ",
  },
} as const;
export type PlannedFeature = keyof typeof plannedFeatures;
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

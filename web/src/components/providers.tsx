"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useState, type ReactNode } from "react";
export type SiteSettings = {
  writesEnabled: boolean;
  learningMode: boolean;
  developerName: string;
};
const SettingsContext = createContext<SiteSettings>({
  writesEnabled: false,
  learningMode: false,
  developerName: "",
});
export const useSiteSettings = () => useContext(SettingsContext);
export function Providers({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: ReactNode;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15000,
            retry: false,
            refetchOnWindowFocus: false,
          },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <SettingsContext.Provider value={settings}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SettingsContext.Provider>
  );
}

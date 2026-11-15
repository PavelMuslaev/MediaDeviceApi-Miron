import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Providers } from "@/components/providers";
import { getSiteSettings } from "@/lib/server-config";
import "./globals.scss";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "Media Device · SIGNAL", template: "%s · Media Device" },
  description: "Каталог устройств и авторские обзоры. Техника в деталях.",
};
const themeScript = `try{const t=localStorage.getItem('media-device-theme');document.documentElement.dataset.theme=t==='dark'||((t!=='light')&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'}catch{}`;
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = getSiteSettings();
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers settings={settings}>
          <a className="skip-link" href="#main">
            К содержимому
          </a>
          {(settings.learningMode || settings.writesEnabled) && (
            <div className="environment-strip">
              <span>
                <b>SIGNAL</b> / MEDIA DEVICE
              </span>
              <span>
                {settings.writesEnabled
                  ? "Учебный стенд · редактирование доступно"
                  : "Учебный стенд · только чтение"}
              </span>
            </div>
          )}
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="site-footer">
            <Link className="brand" href="/">
              MEDIA<span>DEVICE</span>
              <i>↗</i>
            </Link>
            <p>Техника. Опыт. Твой выбор.</p>
            <nav aria-label="Навигация внизу страницы">
              <Link href="/devices">Устройства</Link>
              <Link href="/reviews">Обзоры</Link>
              <Link href="/profile">Профиль</Link>
            </nav>
            <small>Media Device / SIGNAL</small>
          </footer>
        </Providers>
      </body>
    </html>
  );
}

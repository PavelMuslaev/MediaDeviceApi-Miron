"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { useSiteSettings } from "./providers";
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("system");
  const [effectiveTheme, setEffectiveTheme] = useState("light");
  const [themeReady, setThemeReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { writesEnabled } = useSiteSettings();
  useEffect(() => {
    try {
      const saved = localStorage.getItem("media-device-theme");
      if (["light", "dark", "system"].includes(saved || "")) setTheme(saved!);
    } catch {}
    setThemeReady(true);
  }, []);
  useEffect(() => {
    if (!themeReady) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const value =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      document.documentElement.dataset.theme = value;
      setEffectiveTheme(value);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme, themeReady]);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dialog.current?.showModal();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  function changeTheme(value: string) {
    setTheme(value);
    try {
      localStorage.setItem("media-device-theme", value);
    } catch {}
  }
  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Media Device — главная">
          MEDIA<span>DEVICE</span>
          <i>↗</i>
        </Link>
        <nav
          id="main-navigation"
          className={`header-nav ${open ? "open" : ""}`}
          aria-label="Главная навигация"
          onClick={() => setOpen(false)}
        >
          <Link
            href="/devices"
            aria-current={pathname.startsWith("/devices") ? "page" : undefined}
          >
            Устройства
          </Link>
          <Link
            href="/categories"
            aria-current={pathname === "/categories" ? "page" : undefined}
          >
            Категории
          </Link>
          <Link
            href="/reviews"
            aria-current={pathname.startsWith("/reviews") ? "page" : undefined}
          >
            Обзоры
          </Link>
          <Link
            href="/about"
            aria-current={pathname === "/about" ? "page" : undefined}
          >
            О проекте
          </Link>
        </nav>
        <div className="header-actions">
          {writesEnabled && (
            <Link href="/devices/new" className="header-add">
              Добавить <Icon name="plus" />
            </Link>
          )}
          <button
            className="icon-btn"
            onClick={() => dialog.current?.showModal()}
            aria-label="Поиск устройств"
          >
            <Icon name="search" />
          </button>
          <button
            className="icon-btn"
            disabled={!themeReady}
            onClick={() =>
              changeTheme(effectiveTheme === "dark" ? "light" : "dark")
            }
            aria-label={
              effectiveTheme === "dark"
                ? "Включить светлую тему"
                : "Включить тёмную тему"
            }
            title={
              effectiveTheme === "dark"
                ? "Включить светлую тему"
                : "Включить тёмную тему"
            }
          >
            <Icon name={effectiveTheme === "dark" ? "moon" : "sun"} />
          </button>
          <Link
            href="/profile"
            className="icon-btn"
            aria-label="Личный кабинет"
          >
            <Icon name="user" />
          </Link>
          <button
            className="icon-btn mobile-menu"
            aria-label="Меню"
            aria-controls="main-navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </header>
      <dialog ref={dialog} aria-labelledby="search-dialog-title">
        <div className="dialog-head">
          <h2 id="search-dialog-title">Что ищем?</h2>
          <button
            className="icon-btn"
            onClick={() => dialog.current?.close()}
            aria-label="Закрыть поиск"
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          action="/devices"
          onSubmit={() => dialog.current?.close()}
          className="dialog-search"
        >
          <label htmlFor="header-search">Модель или производитель</label>
          <input
            id="header-search"
            name="q"
            type="search"
            required
            maxLength={200}
            autoFocus
          />
          <button className="btn primary">
            Найти <Icon name="arrow" />
          </button>
        </form>
        <div className="dialog-shortcuts">
          <Link href="/devices" onClick={() => dialog.current?.close()}>
            Все устройства ↗
          </Link>
          {writesEnabled && (
            <Link href="/devices/new" onClick={() => dialog.current?.close()}>
              Добавить устройство ↗
            </Link>
          )}
          <Link href="/profile" onClick={() => dialog.current?.close()}>
            Личный кабинет · в разработке ↗
          </Link>
        </div>
      </dialog>
    </>
  );
}

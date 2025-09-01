"use client";

import { usePathname, useRouter } from "next/navigation";
import { Link } from "@/i18n/navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Sun, MoonIcon, MountainIcon, User2 } from "lucide-react"; // assuming your icons are imported
import { useAuth } from "@/context/authContext";
import { useApi } from "@/config/useApi";

export default function Navbar() {
  const t = useTranslations("Navbar"); // <- add this
  const { setTheme, theme } = useTheme();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { logged , logout} = useAuth();
  const api = useApi()

  const locales = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "ar", label: "العربية" },
  ];

  function handleLocaleChange(newLocale) {
    const newPathname = pathname.replace(/^\/(en|fr|ar)/, `/${newLocale}`);
    router.push(newPathname);
  }

  const handleLogout = async () => {
    const res = await api.post('/logout')
    console.log('logout' , res)

    if(res.status === 200 || res.status === 201) {
      logout()
      router.push('/login')
    }
  }

  return (
    <header className="navbar sticky top-0 z-50 w-full border-b bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2" prefetch={false}>
          <MountainIcon className="h-6 w-6" />
          <span className="sr-only">Acme Inc</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link
            href="/"
            className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
            prefetch={false}
          >
            {t("home")}
          </Link>
          <Link
            href="#"
            className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
            prefetch={false}
          >
            {t("about")}
          </Link>
          {!logged ? (
            <>
              <Link
                href="/login"
                className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
                prefetch={false}
              >
                {t("login")}
              </Link>
              <Link
                href="/signup"
                className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
                prefetch={false}
              >
                {t("register")}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/profile"
                className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50"
                prefetch={false}
              >
                {t("profile")}
              </Link>
            </>
          )}
        </nav>
        <div className="flex items-center gap-4">
          {/* Language switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label={t("languageLabel")}
              >
                {locales.find((l) => l.code === locale)?.label || locale}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {locales.map(({ code, label }) => (
                <DropdownMenuItem
                  key={code}
                  className="cursor-pointer"
                  style={{ fontFamily: "'Cairo', sans-serif" }}
                  onClick={() => handleLocaleChange(code)}
                >
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Dark mode toggle */}
          <Toggle
            aria-label={t("darkModeToggle")}
            className="rounded-full"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "light" ? (
              <MoonIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            ) : (
              <Sun className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            )}
          </Toggle>
          {logged && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <User2 className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}

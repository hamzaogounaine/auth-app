"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/context/authContext";
import { useEffect } from "react";
import { useApi } from "@/config/useApi";

export default function HomePage() {
  const t = useTranslations("HomePage");
  const { accessToken, login, logout } = useAuth();
  const api = useApi();

 

  return (
    <div>
      <h1>{t("title")}</h1>
      accessToken : {accessToken && accessToken} <br />
      <Link href="/about">{t("about")}</Link>
    </div>
  );
}

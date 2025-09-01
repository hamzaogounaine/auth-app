"use client";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import axios from "axios";
import { Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "@/i18n/navigation";
import { useApi } from "@/config/useApi";

export default function ForgotPassword() {
  const t = useTranslations("ResetPassword");

  const api = useApi()

  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    document.body.appendChild(script);

    window.onTurnstileSuccess = (token) => {
      setToken(token);
    };
  }, []);

  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      // Verify captcha
      const verifyRes = await api.post(
        "/verify-turnstile",
        { token }
      );

      console.log(verifyRes)
      if (verifyRes.data.success) {
        setMessage(t("captchaFailed") || "Captcha verification failed.");
        setLoading(false);
        return;
      }

      // Reset password request
      const response = await api.post("/reset-password", {email});
      console.log("response", response)
      if (response.status === 200 || response.status === 201) {
        setMessage(t("successMessage") || "Password reset successfully.");
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch (error) {
      console.log(error);
      setMessage(error.response?.data?.message || t("errorMessage"));
    } finally {
      setLoading(false);
      if (window.turnstile) {
        window.turnstile.reset();
        setToken("");
      }
    }
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-gray-900">
      {/* Left side - form */}
      <div className="lg:w-1/2 flex flex-col justify-center px-12 py-16 max-w-md mx-auto w-full">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold mb-3">{t("title")}</h1>
          <p className="text-gray-600 dark:text-gray-400">{t("description")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          <div>
            <Label htmlFor="email" className="mb-1 block font-medium">
              {t("emailLabel")}
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t("emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        
          <div className="flex justify-center">
            <div
              className="cf-turnstile"
              data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              data-callback="onTurnstileSuccess"
            ></div>
          </div>

          {message && <p className="text-red-600 text-center text-sm">{message}</p>}

          <Button
            type="submit"
            className="w-full bg-teal-900 hover:bg-teal-800 text-white py-3 rounded-md"
            disabled={loading}
          >
            {loading ? (
              <Loader className="animate-spin mx-auto" />
            ) : (
              t("resetButton")
            )}
          </Button>
        </form>
      </div>

      {/* Right side - marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative text-white flex-col justify-center px-16 py-16">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://i.pinimg.com/736x/fa/30/83/fa308318bea3b32b940ea00c8e14d528.jpg')",
          }}
        ></div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black to-white opacity-50"></div>

        <div className="relative z-10">{/* Extra content if needed */}</div>
      </div>
    </div>
  );
}

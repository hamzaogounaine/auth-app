"use client";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import axios from "axios";
import { Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useRouter } from "@/i18n/navigation";
import { useAuth } from "@/context/authContext";

export default function Signup() {
  const t = useTranslations("SignupPage");
  const formAction = `${process.env.NEXT_PUBLIC_BACKEND_URL}/register`;
  const verificationLink = `${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-turnstile`;
   const { accessToken, login, logged } = useAuth();
    const router = useRouter()

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(logged) {
      router.push('/')
    }
  }, [accessToken, logged , router])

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
    setErrors({});
    setLoading(true);

    try {
      const verifyRes = await axios.post(
        verificationLink,
        { token },
        { withCredentials: true }
      );

      if (!verifyRes.data.success) {
        setMessage(t("captchaFailed"));
        setLoading(false);
        return;
      }

      const response = await axios.post(formAction, formData, {
        withCredentials: true,
      });

      if (response.status === 200 || response.status === 201) {
        alert(t("success"));
      }
    } catch (error) {
      setErrors(error.response?.data?.errors || {});
      setMessage(error.response?.data?.message );
    } finally {
      if (window.turnstile) {
        window.turnstile.reset();
        setToken("");
      }
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-gray-900">
      {/* Left side - form */}
      <div className="lg:w-1/2 flex flex-col justify-center px-12 py-16 max-w-md mx-auto w-full">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold mb-3">{t("title")}</h1>
          <p className="text-gray-600 dark:text-gray-400">{t("description")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 w-full">
          {/* Username */}
          <div>
            <Label className="mb-1 block font-medium" htmlFor="username">{t("usernameLabel")}</Label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder={t("usernamePlaceholder")}
              value={formData.username}
              onChange={handleChange}
              required
            />
            {errors.username && (
              <p className="text-sm text-red-600">{errors.username}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <Label className="mb-1 block font-medium" htmlFor="email">{t("emailLabel")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t("emailPlaceholder")}
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && (
              <p className="text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <Label className="mb-1 block font-medium" htmlFor="password">{t("passwordLabel")}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder={t("passwordLabel")}
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && (
              <p className="text-sm text-red-600">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <Label className="mb-1 block font-medium" htmlFor="confirmPassword">{t("confirmPasswordLabel")}</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder={t("confirmPasswordLabel")}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            {errors.confirmPassword && (
              <p className="text-sm text-red-600">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Captcha */}
          <div className="flex justify-center">
            <div
              className="cf-turnstile"
              data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              data-callback="onTurnstileSuccess"
            />
          </div>

          {message && (
            <p className="text-red-600 text-center text-sm">{message}</p>
          )}

          {/* Submit button */}
          <Button
            type="submit"
            className="w-full bg-teal-900 hover:bg-teal-800 text-white py-3 rounded-md"
            disabled={loading}
          >
            {loading ? <Loader className="animate-spin mx-auto" /> : t("signUpButton")}
          </Button>
        </form>

        <hr className="my-6" />

        {/* Social logins */}
        <div className="space-y-3">
          <button className="w-full border border-gray-300 rounded py-2 flex items-center justify-center gap-2 hover:bg-gray-100">
            <img
              src="https://www.svgrepo.com/show/303108/google-icon-logo.svg"
              alt="Google"
              className="w-5 h-5"
            />
            {t("continueWithGoogle")}
          </button>
          <button className="w-full border border-gray-300 rounded py-2 flex items-center justify-center gap-2 hover:bg-gray-100">
            <img
              src="https://www.svgrepo.com/show/512317/github-142.svg"
              alt="Github"
              className="w-5 h-5"
            />
            {t("continueWithGithub")}
          </button>
        </div>

        {/* Login link */}
        <p className="text-center text-sm mt-6 text-gray-600 dark:text-gray-400">
          {t("alreadyHaveAccount")}{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            {t("loginLink")}
          </Link>
        </p>
      </div>

      {/* Right side - marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative text-white flex-col justify-center px-16 py-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://i.pinimg.com/736x/fa/30/83/fa308318bea3b32b940ea00c8e14d528.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black to-white opacity-50" />
        <div className="relative z-10">{/* Optional marketing content */}</div>
      </div>
    </div>
  );
}

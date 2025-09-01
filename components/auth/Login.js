"use client";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import axios from "axios";
import { Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useRouter } from "@/i18n/navigation";
import { redirect } from "next/navigation";
import { useAuth } from "@/context/authContext";

export default function Login() {
  const t = useTranslations("LoginPage");
  const formAction = `${process.env.NEXT_PUBLIC_BACKEND_URL}/login`;
  const verificationLink = `${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-turnstile`;
  const deviceVerificationLin = `${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-device`;

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifyDevice, setVerifyDevice] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationLoading , setVerificationLoading] = useState(false)
  const { accessToken, login, logged } = useAuth();
  const router = useRouter()

  useEffect(() => {
    console.log("logged" , logged)
    if(logged) {
      router.push('/')
    }
  }, [ logged , router, accessToken])

 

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
      const verifyRes = await axios.post(
        verificationLink,
        { token },
        { withCredentials: true }
      );
      if (verifyRes.data.success) {
        setMessage(t("captchaFailed") || "Captcha verification failed.");
        setLoading(false);
        return;
      }

      const response = await axios.post(formAction, formData, {
        withCredentials: true,
      });
      console.log(response);

      setLoading(false);
      if (response.status === 200 || response.status === 201) {
        login(response.data.accessToken);
        setTimeout(() => router.push("/"), 2000);
      }
    } catch (error) {
      console.log("error", error);
      if (error.response.data.shouldVerify) {
        setVerifyDevice(true);
      }
      setMessage(error.response?.data?.message);
      setLoading(false);
    } finally {
      if (window.turnstile) {
        window.turnstile.reset();
        setToken("");
      }
    }
  };

  const handleVerificationSubmit = async () => {
    setMessage('')
    setVerificationLoading(true)
    try {
      const res = await axios.post(
        deviceVerificationLin ,
        { code: verificationCode , username : formData.username},
        { withCredentials: true }
      );
      console.log(res)
      if (res.status === 201 || res.status === 200) {
        setMessage(res.data.message);
        login(res.data.accessToken);
        router.push('/')
      }
    } catch (err) {
      console.log(err)
      setVerificationLoading(false)
      setMessage(err.response.data.message);
    }
    finally {
      setVerificationLoading(false)

    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if(logged) {
    return <h1>You're already logged In</h1>
  }

  return (
    <div className="min-h-screen flex bg-white dark:bg-gray-900">
      {/* Left side - form */}
      <div className="lg:w-1/2 flex flex-col justify-center px-12 py-16 max-w-md mx-auto w-full">
        {verifyDevice ? (
          <div className="space-y-6 w-full max-w-md mx-auto">
            <div className="mb-6 text-center">
              <h1 className="text-3xl font-semibold mb-2">
                {t("verifyTitle")}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {t("verifyDescription")}
              </p>
            </div>

            <div>
              <Label
                htmlFor="verificationCode"
                className="mb-1 block font-medium"
              >
                {t("verificationCodeLabel")}
              </Label>
              <Input
                id="verificationCode"
                placeholder={t("verificationCodePlaceholder")}
                className="text-lg "
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                disabled = {verificationLoading}
              />
            </div>

            {message && (
              <p className="text-red-600 text-center text-sm">{message}</p>
            )}

            <Button
              disabled={verificationLoading}
              onClick={handleVerificationSubmit}
              className="w-full bg-teal-900 hover:bg-teal-800 text-white py-3 rounded-md"
            >
              {!verificationLoading ? t("loginButton") : <Loader className="animate-spin" />}
            </Button>

            <p className="text-sm text-center text-gray-600 dark:text-gray-400">
              {t("didNotReceiveCode")}{" "}
              <button className="text-blue-600 hover:underline">
                {t("resendCode")}
              </button>
            </p>
          </div>
        ) : (
          <>
            <div className="mb-10">
              <h1 className="text-3xl font-semibold mb-3">{t("title")}</h1>
              <p className="text-gray-600 dark:text-gray-400">
                {t("description")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 w-full">
              <div>
                <Label htmlFor="username" className="mb-1 block font-medium">
                  {t("usernameLabel")}
                </Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder={t("usernamePlaceholder")}
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="password" className="mb-1 block font-medium">
                  {t("passwordLabel")}
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder={t("passwordLabel")}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <p className="text-sm text-right mt-1">
                  <Link href="forgot-password" className="text-blue-600 hover:underline">
                    {t("forgotPassword") || "Forgot Password?"}
                  </Link>
                </p>
              </div>

              <div className="flex justify-center">
                <div
                  className="cf-turnstile"
                  data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                  data-callback="onTurnstileSuccess"
                ></div>
              </div>

              {message && (
                <p className="text-red-600 text-center text-sm">{message}</p>
              )}

              <Button
                type="submit"
                className="w-full bg-teal-900 hover:bg-teal-800 text-white py-3 rounded-md"
                disabled={loading}
              >
                {loading ? (
                  <Loader className="animate-spin mx-auto" />
                ) : (
                  t("loginButton")
                )}
              </Button>
            </form>

            <hr className="my-6" />

            <div className="space-y-3">
              <button className="w-full border border-gray-300 rounded py-2 flex items-center justify-center gap-2 hover:bg-gray-100">
                <img
                  src="https://www.svgrepo.com/show/303108/google-icon-logo.svg"
                  alt="Google"
                  className="w-5 h-5"
                />
                {t("continueWithGoogle") || "Continue with Google"}
              </button>
              <button className="w-full border border-gray-300 rounded py-2 flex items-center justify-center gap-2 hover:bg-gray-100">
                <img
                  src="https://www.svgrepo.com/show/512317/github-142.svg"
                  alt="Apple"
                  className="w-5 h-5"
                />
                {t("continueWithApple") || "Continue with Apple"}
              </button>
            </div>

            <p className="text-center text-sm mt-6 text-gray-600 dark:text-gray-400">
              {t("signupPrompt")}{" "}
              <Link href="/signup" className="text-blue-600 hover:underline">
                {t("signupLink")}
              </Link>
            </p>
          </>
        )}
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

        {/* Content goes here */}
        <div className="relative z-10">{/* Your content here */}</div>
      </div>
    </div>
  );
}

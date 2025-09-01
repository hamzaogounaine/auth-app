"use client"

import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Loader, AlertTriangle, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRouter } from "@/i18n/navigation"
import { useApi } from "@/config/useApi"

export default function ResetPassword() {
  const t = useTranslations("ResetPassword")
  const api = useApi()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [token, setToken] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [authError, setAuthError] = useState("")
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    // Get token and email from URL parameters
    const urlToken = searchParams.get("token")
    const urlEmail = searchParams.get("email")

    if (!urlToken || !urlEmail) {
      setAuthError(
        t("authError") ||
          "Invalid or missing reset token. Please request a new password reset link."
      )
      return
    }

    setToken(urlToken)
    setEmail(urlEmail)
  }, [searchParams, t])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage("")
    setAuthError("")
    setFieldErrors({})
    setLoading(true)

    try {
      const response = await api.post("/reset-password/confirm", {
        token,
        email,
        password,
        confirmPassword,
      })

      if (response.status === 200 || response.status === 201) {
        setMessage(t("successMessage") || "Password reset successfully.")
        // redirect after success
        setTimeout(() => router.push("/login"), 2000)
      }
    } catch (error) {
      console.log(error)

      if (error.response?.status === 401 || error.response?.status === 403) {
        if (error.response?.data?.errors) {
          // capture field-level errors
          setFieldErrors(error.response.data.errors)
        } else {
          setAuthError(
            error.response?.data?.error ||
              t("tokenExpired") ||
              "Reset token has expired or is invalid. Please request a new password reset."
          )
        }
      } else {
        setMessage(
          error.response?.data?.message ||
            t("errorMessage") ||
            "An error occurred. Please try again."
        )
      }
    } finally {
      setLoading(false)
    }
  }

  // If there's an authorization error, show alert and redirect option
  if (authError) {
    return (
      <div className="min-h-screen flex bg-white dark:bg-gray-900">
        <div className="lg:w-1/2 flex flex-col justify-center px-12 py-16 max-w-md mx-auto w-full">
          <div className="mb-10">
            <h1 className="text-3xl font-semibold mb-3">
              {t("title") || "Reset Password"}
            </h1>
          </div>

          <Alert className="mb-6 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <AlertDescription className="text-red-800 dark:text-red-200">
              {authError}
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <Button
              onClick={() => router.push("/forgot-password")}
              className="w-full bg-teal-900 hover:bg-teal-800 text-white py-3 rounded-md"
            >
              {t("requestNewReset") || "Request New Password Reset"}
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/login")}
              className="w-full py-3 rounded-md"
            >
              {t("backToLogin") || "Back to Login"}
            </Button>
          </div>
        </div>

        {/* Right side - marketing */}
        <div className="hidden lg:flex lg:w-1/2 relative text-white flex-col justify-center px-16 py-16">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://i.pinimg.com/736x/fa/30/83/fa308318bea3b32b940ea00c8e14d528.jpg')",
            }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-br from-black to-white opacity-50"></div>
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-4">
              {t("marketingTitle") || "Secure Password Reset"}
            </h2>
            <p className="text-lg opacity-90">
              {t("marketingDescription") ||
                "Your security is our priority. Reset your password safely and securely."}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-white dark:bg-gray-900">
      {/* Left side - form */}
      <div className="lg:w-1/2 flex flex-col justify-center px-12 py-16 max-w-md mx-auto w-full">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold mb-3">
            {t("title") || "Reset Password"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {t("description") || "Enter your new password below."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          {/* Password field */}
          <div>
            <Label htmlFor="password" className="mb-1 block font-medium">
              {t("passwordLabel") || "New Password"}
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder={t("passwordPlaceholder") || "Enter new password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Confirm password field */}
          <div>
            <Label htmlFor="confirmPassword" className="mb-1 block font-medium">
              {t("confirmPasswordLabel") || "Confirm Password"}
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder={
                  t("confirmPasswordPlaceholder") || "Confirm new password"
                }
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          {/* Global messages */}
          {message && (
            <Alert
              className={`${
                message.includes("success")
                  ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950"
                  : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950"
              }`}
            >
              <AlertDescription
                className={`${
                  message.includes("success")
                    ? "text-green-800 dark:text-green-200"
                    : "text-red-800 dark:text-red-200"
                }`}
              >
                {message}
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full bg-teal-900 hover:bg-teal-800 text-white py-3 rounded-md"
            disabled={loading}
          >
            {loading ? (
              <Loader className="animate-spin mx-auto" />
            ) : (
              t("resetButton") || "Reset Password"
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push("/login")}
            className="text-teal-900 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 text-sm"
          >
            {t("backToLogin") || "Back to Login"}
          </button>
        </div>
      </div>

      {/* Right side - marketing */}
      <div className="hidden lg:flex lg:w-1/2 relative text-white flex-col justify-center px-16 py-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://i.pinimg.com/736x/fa/30/83/fa308318bea3b32b940ea00c8e14d528.jpg')",
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-br from-black to-white opacity-50"></div>
        <div className="relative z-10">
          <h2 className="text-4xl font-bold mb-4">
            {t("marketingTitle") || "Secure Password Reset"}
          </h2>
          <p className="text-lg opacity-90">
            {t("marketingDescription") ||
              "Your security is our priority. Create a strong password to protect your account."}
          </p>
        </div>
      </div>
    </div>
  )
}

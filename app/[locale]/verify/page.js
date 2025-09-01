"use client";
import axios from "axios";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const Page = () => {
  const t = useTranslations("VerifyEmailPage");
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const verifyLink = `${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-email`;
  const resendLink = `${process.env.NEXT_PUBLIC_BACKEND_URL}/request-newLink`;

  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationResult, setVerificationResult] = useState(null);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  // Handle email verification
  useEffect(() => {
    const verifyEmail = async () => {
      try {
        setIsVerifying(true);
        const { data } = await axios.post(
          verifyLink,
          { token, email },
          { withCredentials: true }
        );
        setVerificationResult({
          success: true,
          message: data?.message || t("verificationSuccessMessage"),
        });
      } catch (error) {
        let errorMessage =
          error.response?.data?.message || t("verificationFailedMessage");
        setVerificationResult({ success: false, message: errorMessage });
      } finally {
        setIsVerifying(false);
      }
    };

    if (token && email) {
      verifyEmail();
    } else {
      setIsVerifying(false);
      setVerificationResult({
        success: false,
        message: t("missingParams"),
      });
    }
  }, [token, email, verifyLink, t]);

  // Handle resend verification link
  const handleResendLink = async () => {
    setIsResending(true);
    setResendMessage("");
    try {
      const { data } = await axios.post(
        resendLink,
        { email },
        { withCredentials: true }
      );
      setResendMessage(data?.message || t("linkSentMessage"));
    } catch (error) {
      setResendMessage(
        error.response?.data?.message || t("linkFailedMessage")
      );
    } finally {
      setIsResending(false);
    }
  };

  // Loading state
  if (isVerifying) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-secondary px-4">
        <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-sm w-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            {t("verifyingTitle")}
          </h2>
          <p className="text-gray-600 text-sm">{t("verifyingDescription")}</p>
        </div>
      </div>
    );
  }

  // Result UI
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-secondary px-4">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md w-full">
        {verificationResult?.success ? (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-green-800 mb-2">
              {t("verificationSuccessTitle")}
            </h2>
            <p className="text-gray-600 mb-4">{verificationResult.message}</p>
            <button
              onClick={() => (window.location.href = "/login")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors w-full"
            >
              {t("goToLogin")}
            </button>
          </>
        ) : (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-red-800 mb-2">
              {t("verificationFailedTitle")}
            </h2>
            <p className="text-gray-600 mb-4">{verificationResult?.message}</p>

            <button
              onClick={handleResendLink}
              disabled={isResending}
              className={`${
                isResending ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
              } text-white font-medium py-2 px-4 rounded-lg transition-colors w-full`}
            >
              {isResending ? t("sending") : t("requestNewLink")}
            </button>

            {resendMessage && (
              <p
                className={`mt-4 text-sm ${
                  resendMessage.toLowerCase().includes("failed")
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              >
                {resendMessage}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Page;

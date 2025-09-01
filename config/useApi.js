import { useAuth } from "@/context/authContext";
import { useRouter } from "@/i18n/navigation";
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
  withCredentials: true,
});

const refreshLink = `${process.env.NEXT_PUBLIC_BACKEND_URL}/refresh`;

export const refreshAccessToken = async () => {
  try {
    const response = await axios.get(refreshLink, { withCredentials: true });
    return response.data.accessToken;
  } catch (err) {
    console.error("Error refreshing access token:", err);
    return null; // return null if refresh fails
  }
};

let isInterceptorAttached = false;

export const useApi = () => {
  const { login, accessToken } = useAuth();
  const router = useRouter();

  if (!isInterceptorAttached) {
    // Request interceptor: attach access token
    api.interceptors.request.use((config) => {
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    });

    // Response interceptor: handle refresh & login
    api.interceptors.response.use(
      (res) => res,
      async (error) => {
        try {
          if (error.response?.data?.mustRefresh) {
            const newAccessToken = await refreshAccessToken();
            if (newAccessToken) {
              login(newAccessToken);
              // Retry original request
              error.config.headers.Authorization = `Bearer ${newAccessToken}`;
              return api(error.config);
            } else {
              router.push("/login");
              return Promise.reject(error);
            }
          }

          if (error.response?.data?.mustLogin) {
            router.push("/login");
            return Promise.reject(error);
          }

          return Promise.reject(error);
        } catch (err) {
          console.error("Error in response interceptor:", err);
          return Promise.reject(err);
        }
      }
    );

    isInterceptorAttached = true;
  }

  return api;
};

import axios, { type InternalAxiosRequestConfig, AxiosResponse, AxiosError } from "axios";
import qs from "qs";
import { useUserStoreHook } from "@/store/modules/user";
import { HttpCodeEnum } from "@/enums";
import { AuthStorage, redirectToLogin } from "@/utils/auth";
import { useMessageHook } from "@/plugins";

const message = useMessageHook();

// Token 刷新相关状态
let isRefreshingToken = false;
// 重试队列
const pendingRequests: Array<{
  resolve: (config: InternalAxiosRequestConfig) => void;
  reject: (reason?: any) => void;
  config: InternalAxiosRequestConfig;
}> = [];

/**
 * 创建 HTTP 请求实例
 */
const httpRequest = axios.create({
  baseURL: "",
  timeout: 50000,
  headers: { "Content-Type": "application/json;charset=utf-8" },
  paramsSerializer: (params) => qs.stringify(params),
});

/**
 * 请求拦截器 - 在刷新期间中断请求
 */
httpRequest.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // 如果请求不需要认证，直接放行
    if (config.headers.Authorization === "no-auth") {
      delete config.headers.Authorization;
      return config;
    }

    const accessToken = AuthStorage.getAccessToken();

    // 如果没有 Token，直接跳转登录
    if (!accessToken) {
      await redirectToLogin("请先登录");
      throw new Error("No token");
    }

    // ✅ 如果正在刷新 Token，中断请求并等待
    if (isRefreshingToken) {
      console.log(`[请求拦截] Token 刷新中，请求等待: ${config.url}`);

      return new Promise((resolve, reject) => {
        pendingRequests.push({
          resolve: (updatedConfig: InternalAxiosRequestConfig) => {
            const newToken = AuthStorage.getAccessToken();
            if (newToken && updatedConfig.headers) {
              updatedConfig.headers.Authorization = `Bearer ${newToken}`;
            }
            resolve(updatedConfig);
          },
          reject,
          config,
        });
      });
    }

    // 正常情况：添加 Token
    config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  },
  (error) => {
    console.error("Request interceptor error:", error);
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器
 */
httpRequest.interceptors.response.use(
  (response: AxiosResponse) => {
    if (response.config.responseType === "blob") {
      return response;
    }

    const { status, data } = response;

    if (status === HttpCodeEnum.SUCCESS) {
      return data;
    }
  },
  async (error: AxiosError) => {
    const { config, response, message: msg } = error;

    if (response) {
      const { status } = response;

      switch (status) {
        case HttpCodeEnum.UNAUTHORIZED:
          if (!config) {
            return Promise.reject(new Error("请求配置不存在"));
          }
          return refreshTokenAndRetry(config);
        case HttpCodeEnum.FORBIDDEN:
          await redirectToLogin("登录已过期，请重新登录");
          return Promise.reject(new Error("禁止访问: 403"));
        case HttpCodeEnum.INTERNAL_SERVER_ERROR:
          return Promise.reject(new Error("系统错误: 500"));
        default:
          return Promise.reject(error);
      }
    }
    if (msg) {
      message.error(msg);
    }
    return Promise.reject(error);
  }
);

/**
 * 刷新 Token 并重试请求 - 简化版
 */
async function refreshTokenAndRetry(config: InternalAxiosRequestConfig): Promise<any> {
  // 如果已经在刷新中（理论上不会发生，但做个保护）
  if (isRefreshingToken) {
    return new Promise((resolve, reject) => {
      pendingRequests.push({
        resolve: () => {
          const newToken = AuthStorage.getAccessToken();
          config.headers.Authorization = `Bearer ${newToken}`;
          httpRequest(config).then(resolve).catch(reject);
        },
        reject,
        config,
      });
    });
  }

  // 开始刷新流程
  isRefreshingToken = true;
  console.log("[Token] 过期，开始刷新...");

  try {
    // 刷新 Token
    await useUserStoreHook().refreshToken();
    console.log("[Token] 刷新成功");

    // 重试当前请求
    const newToken = AuthStorage.getAccessToken();
    config.headers.Authorization = `Bearer ${newToken}`;
    const result = await httpRequest(config);

    // 重试所有在请求拦截器中等待的请求
    console.log(`[Token] 重试 ${pendingRequests.length} 个等待的请求`);
    const requests = [...pendingRequests];
    pendingRequests.length = 0;

    requests.forEach(({ resolve, config }) => {
      resolve(config); // 触发请求拦截器中的 Promise
    });

    return result;
  } catch (refreshError) {
    console.error("[Token] 刷新失败:", refreshError);

    // 拒绝所有等待的请求
    const requests = [...pendingRequests];
    pendingRequests.length = 0;
    requests.forEach(({ reject }) => {
      reject(new Error("Token refresh failed"));
    });

    await redirectToLogin("登录状态已失效，请重新登录");
    return Promise.reject(refreshError);
  } finally {
    isRefreshingToken = false;
  }
}

export default httpRequest;

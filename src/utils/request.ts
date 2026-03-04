import axios, { type InternalAxiosRequestConfig, AxiosResponse, AxiosError } from "axios";
import qs from "qs";
import { useUserStoreHook } from "@/store/modules/user";
import { ErrorCodeEnum, HttpCodeEnum } from "@/enums";
import { AuthStorage, redirectToLogin } from "@/utils/auth";
import { useMessageHook, RequestManager, RequestInfo } from "@/plugins";

const message = useMessageHook();
const requestManager = new RequestManager();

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
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return requestManager.add(config);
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
    // 成功，从队列中移除
    requestManager.remove(response.config);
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
    let errMsg = msg;

    if (response) {
      const { status, data } = response;
      const { code, message } = data as { code: number; message: string };
      errMsg = message;
      if (status === HttpCodeEnum.UNAUTHORIZED) {
        // 进一步判断
        // token过期
        if (code === ErrorCodeEnum.TOKEN_EXPIRED && config) {
          return refreshTokenAndRetry();
        }
      } else if (status === HttpCodeEnum.FORBIDDEN) {
        errMsg = "禁止访问: 403";
        await redirectToLogin("登录已过期，请重新登录");
      } else if (status === HttpCodeEnum.INTERNAL_SERVER_ERROR) {
        errMsg = "系统错误: 500";
      }
    }
    if (errMsg) {
      message.error(msg);
    }
    if (config) {
      // 失败，从队列中移除
      requestManager.remove(config);
    }
    return Promise.reject(error);
  }
);

// 重试队列
let retryRequests: Array<{
  resolve: (config: InternalAxiosRequestConfig) => void;
  reject: (reason?: any) => void;
  config: InternalAxiosRequestConfig;
}> = [];

async function refreshTokenAndRetry(): Promise<any> {
  return new Promise(async (resolve, reject) => {
    try {
      const pendingRequestsMap = requestManager.getPendingRequests();
      // 取消求队列中存活的请求，但不删除
      const pendingRequests = Array.from(pendingRequestsMap.values());
      pendingRequests.forEach((requestInfo: RequestInfo) => {
        requestInfo.controller.abort();
      });

      // 刷新 Token
      await useUserStoreHook().refreshTokenOnce();
      // 将请求队列中存活的请求转换为待重试队列
      retryRequests = pendingRequests.map((requestInfo: RequestInfo) => {
        const { config } = requestInfo;
        return {
          resolve: () => {
            const newToken = AuthStorage.getAccessToken();
            config.headers.Authorization = `Bearer ${newToken}`;
            httpRequest(config).then(resolve).catch(reject);
          },
          reject,
          config,
        };
      });
      console.log("Token刷新成功");

      // 重试所有等待重试的请求
      console.log(`重试 ${retryRequests.length} 个等待的请求`);
      const requests = [...retryRequests];
      retryRequests.length = 0;

      requests.forEach(({ resolve, config }) => {
        resolve(config); // 触发请求拦截器中的 Promise
      });
    } catch (refreshError) {
      console.error("Token刷新失败:", refreshError);

      // 拒绝所有等待重试的请求
      const requests = [...retryRequests];
      retryRequests.length = 0;
      requests.forEach(({ reject }) => {
        reject(new Error("Token refresh failed"));
      });

      await redirectToLogin("登录状态已失效，请重新登录");
      return Promise.reject(refreshError);
    }
  });
}

export default httpRequest;

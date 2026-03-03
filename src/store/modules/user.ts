import { store } from "@/store";
import AuthAPI from "@/api/auth";
import type { LoginRequest, UserInfo } from "@/types/api";

import { AuthStorage } from "@/utils/auth";

export const useUserStore = defineStore("user", () => {
  const userInfo = ref<UserInfo>({} as UserInfo);
  const rememberMe = ref(AuthStorage.getRememberMe());

  /**
   * 登录
   * @param {LoginRequest}
   * @returns
   */
  function login(loginRequest: LoginRequest) {
    return new Promise<void>((resolve, reject) => {
      AuthAPI.login(loginRequest)
        .then((data) => {
          const { accessToken } = data;
          AuthStorage.setAccessToken(accessToken);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  let refreshPromise: Promise<void> | null = null;

  /**
   * 多个并发请求遇到 token 过期时，共享同一次 refresh 请求。
   */
  function refreshTokenOnce() {
    if (refreshPromise) return refreshPromise;

    refreshPromise = refreshToken().finally(() => {
      refreshPromise = null;
    });

    return refreshPromise;
  }

  /**
   * 获取用户信息
   *
   * @returns {UserInfo} 用户信息
   */
  function getUserInfo() {
    return new Promise<UserInfo>((_resolve, _reject) => {
      console.log("获取用户信息");
    });
  }

  /**
   * 重置所有状态
   */
  function resetAllState() {
    // 1. 重置用户登录状态和用户信息
    resetUserState();

    return Promise.resolve();
  }

  /**
   * 重置用户状态
   */
  function resetUserState() {
    AuthStorage.clearAuth();
    userInfo.value = {} as UserInfo;
  }

  /**
   * 刷新 token
   */
  function refreshToken() {
    return new Promise<void>((_resolve, _reject) => {
      console.log("刷新token");
    });
  }

  return {
    userInfo,
    rememberMe,
    getUserInfo,
    login,
    resetAllState,
    resetUserState,
    refreshToken,
    refreshTokenOnce,
  };
});

export function useUserStoreHook() {
  return useUserStore(store);
}

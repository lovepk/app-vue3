import request from "@/utils/request";
import type { LoginRequest, LoginResponse } from "@/types/api";

const AUTH_BASE_URL = import.meta.env.VITE_APP_COMB_PROXY + "/comb/auth";

const AuthAPI = {
  login(data: LoginRequest) {
    return request<any, LoginResponse>({
      url: `${AUTH_BASE_URL}/login`,
      method: "post",
      data,
    });
  },
};

export default AuthAPI;

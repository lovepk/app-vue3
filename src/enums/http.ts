/**
 * Http 状态码枚举
 */
export const enum HttpCodeEnum {
  /**
   * 成功
   */
  SUCCESS = 200,

  /**
   * 参数错误
   */
  BAD_REQUEST = 400,

  /**
   * token问题
   */
  UNAUTHORIZED = 401,

  /**
   * 无权限
   */
  FORBIDDEN = 403,

  /**
   * 资源不存在
   */
  NOT_FOUND = 404,

  /**
   * 服务器错误
   */
  INTERNAL_SERVER_ERROR = 500,
}

export const enum ErrorCodeEnum {
  /**
   * token过期
   */
  TOKEN_EXPIRED = 40101,
}

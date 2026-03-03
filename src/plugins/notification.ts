import { App } from "vue";
import { notification } from "ant-design-vue";
import { ArgsProps } from "ant-design-vue/es/notification/interface";

export interface NotificationService {
  success: (options: ArgsProps) => void;
  error: (options: ArgsProps) => void;
  warning: (options: ArgsProps) => void;
  info: (options: ArgsProps) => void;
  open: (options: ArgsProps) => void;
}

export const NOTIFICATION_KEY = Symbol("notification");

export function setupNotification(app: App<Element>) {
  const [api, contextHolder] = notification.useNotification();

  app.component("GlobalNotificationHolder", contextHolder);

  const $notification: NotificationService = {
    success: (options: ArgsProps) => api.success(options),
    error: (options: ArgsProps) => api.error(options),
    warning: (options: ArgsProps) => api.warning(options),
    info: (options: ArgsProps) => api.info(options),
    open: (options: ArgsProps) => api.open(options),
  };

  app.config.globalProperties.$notification = $notification;
  app.provide(NOTIFICATION_KEY, $notification);
}

export function useNotification() {
  const notificationService = inject<NotificationService>(NOTIFICATION_KEY);

  if (!notificationService) {
    console.error("请确认setupNotification是否被正确执行");
    return {
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
      open: () => {},
    };
  }

  return notificationService;
}

export function useNotificationHook() {
  const [api, _] = notification.useNotification();
  return {
    success: (options: ArgsProps) => api.success(options),
    error: (options: ArgsProps) => api.error(options),
    warning: (options: ArgsProps) => api.warning(options),
    info: (options: ArgsProps) => api.info(options),
    open: (options: ArgsProps) => api.open(options),
  };
}

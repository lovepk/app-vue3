import { App } from "vue";
import { message } from "ant-design-vue";
import type { ArgsProps, MessageType, JointContent } from "ant-design-vue/es/message/interface";

export interface MessageService {
  success: (content: JointContent, duration?: number, onClose?: () => void) => MessageType;
  error: (content: JointContent, duration?: number, onClose?: () => void) => MessageType;
  warning: (content: JointContent, duration?: number, onClose?: () => void) => MessageType;
  info: (content: JointContent, duration?: number, onClose?: () => void) => MessageType;
  loading: (content: JointContent, duration?: number, onClose?: () => void) => MessageType;
  open: (config: ArgsProps) => MessageType;
  destroy: () => void;
}

export const MESSAGE_KEY = Symbol("message");

export function setupMessage(app: App<Element>) {
  const [messageApi, contextHolder] = message.useMessage();

  app.component("GlobalMessageHolder", contextHolder);

  const $message: MessageService = {
    success: (content, duration, onClose) => messageApi.success(content, duration, onClose),
    error: (content, duration, onClose) => messageApi.error(content, duration, onClose),
    warning: (content, duration, onClose) => messageApi.warning(content, duration, onClose),
    info: (content, duration, onClose) => messageApi.info(content, duration, onClose),
    loading: (content, duration, onClose) => messageApi.loading(content, duration, onClose),
    open: (config) => messageApi.open(config),
    destroy: () => messageApi.destroy(),
  };

  app.config.globalProperties.$message = $message;
  app.provide(MESSAGE_KEY, $message);
}

export function useMessage() {
  const messageService = inject<MessageService>(MESSAGE_KEY);

  if (!messageService) {
    console.error("请确认setupMessage是否被正确执行，且GlobalMessageHolder组件已挂载");
    return {
      success: () => ({}) as MessageType,
      error: () => ({}) as MessageType,
      warning: () => ({}) as MessageType,
      info: () => ({}) as MessageType,
      loading: () => ({}) as MessageType,
      open: () => ({}) as MessageType,
      destroy: () => {},
    };
  }

  return messageService;
}

export function useMessageHook() {
  // 注意：这个 hook 返回的是全局静态方法，不需要 contextHolder
  return {
    success: (content: JointContent, duration?: number, onClose?: () => void) =>
      message.success(content, duration, onClose),
    error: (content: JointContent, duration?: number, onClose?: () => void) =>
      message.error(content, duration, onClose),
    warning: (content: JointContent, duration?: number, onClose?: () => void) =>
      message.warning(content, duration, onClose),
    info: (content: JointContent, duration?: number, onClose?: () => void) =>
      message.info(content, duration, onClose),
    loading: (content: JointContent, duration?: number, onClose?: () => void) =>
      message.loading(content, duration, onClose),
    open: (config: ArgsProps) => message.open(config),
    destroy: () => message.destroy(),
  };
}

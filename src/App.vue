<!--
 * @Author: 王俊
 * @Date: 2026-02-09 16:45:44
 * @LastEditTime: 2026-03-03 15:45:07
 * @FilePath: /portal-v3/src/App.vue
 * @Description: 
-->
<template>
  <router-view></router-view>
  <GlobalNotificationHolder />
</template>

<script setup lang="ts">
import { useNotification } from "@/plugins/notification";

const notification = useNotification();

onMounted(() => {
  notification.error({
    message: "错误",
    description: "操作失败，请重试",
    duration: 5,
  });
});
</script>

<style scoped>
.aaaa {
  font-size: 11px;
}
</style>

<!--
 * @Author: 王俊
 * @Date: 2026-02-09 16:45:44
 * @LastEditors: 王俊
 * @LastEditTime: 2026-04-24 17:29:17
 * @FilePath: /portal-v3/src/components/HelloWorld.vue
 * @Description: 
-->
<template>
  <h1 class="p-2 color-main font-bold w-2xl">{{ msg }} {{ count }}</h1>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ msg?: string }>(), {
  msg: "hello world",
});
const count = ref(12);
</script>

<style scoped>
.read-the-docs {
  color: #888;
  font-size: 123px;
}
</style>

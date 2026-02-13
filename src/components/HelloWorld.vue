<!--
 * @Author: 王俊
 * @Date: 2026-02-09 16:45:44
 * @LastEditors: 王俊
 * @LastEditTime: 2026-02-13 09:10:08
 * @FilePath: /portal-v3/src/components/HelloWorld.vue
 * @Description: 
-->
<script setup lang="ts">
defineProps<{ msg: string }>();

const count = ref(1);
</script>

<template>
  <h1 class="p-2">{{ msg }}</h1>
  <div>{{ count }}</div>
</template>

<style scoped>
.read-the-docs {
  color: #888;
}
</style>

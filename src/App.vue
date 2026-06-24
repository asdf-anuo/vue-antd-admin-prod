<template>
  <a-config-provider :theme="{ token: { colorPrimary: currentThemeColor } }">
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">
import { currentThemeColor } from './utils/theme';
</script>

<style>
#app {
  height: 100%;
}
</style>

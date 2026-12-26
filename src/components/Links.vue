<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { config } from "../config";
</script>

<template>
  <div class="link-container">
    <a
      v-for="link in config.links"
      :key="link.name"
      :href="link.url"
      target="_blank"
      class="link-item card"
      :title="link.name"
    >
      <Icon
        v-if="link.icon"
        :icon="link.icon"
        width="32"
        height="32"
        class="link-icon"
      />
      <span
        v-else-if="link.iconHtml"
        :v-html="link.iconHtml"
        class="link-icon"
      ></span>
      <span class="link-name">{{ link.name }}</span>
    </a>
  </div>
</template>
<style scoped>
.link-container {
  width: 760px;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 15px;
}
@media screen and (max-width: 800px) {
  .link-container {
    width: 475px;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media screen and (max-width: 500px) {
  .link-container {
    width: calc(100vw - 40px);
  }
}
.link-item {
  text-decoration: none;
  color: var(--text-color);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: 0.3s;
  height: 50px;
  padding-inline: 8px;
  gap: 7px;
}
.link-item:hover {
  background-color: var(--background-color-hover);
}
.link-name {
  font-size: 18px;
  white-space: nowrap;
}
@media screen and (max-width: 500px) {
  .link-name {
    display: none;
  }
}
</style>

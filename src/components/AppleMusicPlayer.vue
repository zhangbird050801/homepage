<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";

const props = defineProps<{ name: string; url: string }>();
const isOpen = ref(false);
const hasOpened = ref(false);

const embedUrl = computed(() => {
  const playlistUrl = new URL(props.url);
  playlistUrl.hostname = "embed.music.apple.com";
  return playlistUrl.href;
});

function togglePlayer() {
  isOpen.value = !isOpen.value;
  if (isOpen.value) hasOpened.value = true;
}
</script>

<template>
  <button
    type="button"
    class="player-button"
    :title="isOpen ? '隐藏播放器' : '打开播放器'"
    :aria-expanded="isOpen"
    aria-controls="apple-music-player"
    @click="togglePlayer"
  >
    <Icon icon="mingcute:music-fill" width="24" height="24" />
  </button>

  <section
    v-show="isOpen"
    id="apple-music-player"
    class="apple-music-player"
    aria-label="Apple Music 播放器"
  >
    <iframe
      v-if="hasOpened"
      :src="embedUrl"
      :title="`Apple Music 歌单 · ${name}`"
      allow="autoplay; encrypted-media; fullscreen; clipboard-write"
      sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
    ></iframe>
    <a :href="url" target="_blank" rel="noopener noreferrer">在 Apple Music 中打开</a>
  </section>
</template>

<style scoped src="./player-button.css"></style>

<style scoped>
.apple-music-player {
  position: fixed;
  top: 70px;
  right: 20px;
  z-index: 10;
  width: min(480px, calc(100vw - 40px));
  padding: 8px;
  box-sizing: border-box;
  border-radius: 16px;
  background-color: var(--background-color);
  backdrop-filter: blur(10px);
  box-shadow: var(--card-shadow);
}

.apple-music-player iframe {
  display: block;
  width: 100%;
  height: min(450px, calc(100dvh - 115px));
  border: 0;
  border-radius: 10px;
}

.apple-music-player a {
  display: block;
  margin-top: 6px;
  color: inherit;
  font-size: 13px;
  text-align: center;
}
</style>

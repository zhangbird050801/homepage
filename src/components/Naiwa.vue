<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const assets = `${import.meta.env.BASE_URL}naiwa/`;
const frog = ref<HTMLButtonElement | null>(null);
const message = ref("你来啦，本蛙等你好久了。");
const idleReady = ref(false);
const state = ref<"idle" | "blink" | "poke" | "laugh">("idle");
const laughUrl = ref("");
const lines = ["慢慢看，本蛙陪着你。", "今天也是可爱的一天！", "本蛙正在认真摸鱼。", "累了就歇会儿叭。"];
const pokes = ["蛙！轻一点啦。", "肚子要被戳扁了！", "再戳本蛙就笑啦。"];
const sample = (items: string[]) => items[Math.floor(Math.random() * items.length)]!;
let audio: HTMLAudioElement | undefined;
let clickTimer: ReturnType<typeof setTimeout> | undefined;
let actionTimer: ReturnType<typeof setTimeout> | undefined;
let blinkTimer: ReturnType<typeof setTimeout> | undefined;
let talkTimer: ReturnType<typeof setInterval> | undefined;
let laughing = false;
let sequence = 0;

function poke() {
  if (laughing) return;
  clearTimeout(actionTimer);
  state.value = "poke";
  message.value = sample(pokes);
  actionTimer = setTimeout(() => { state.value = "idle"; }, 470);
}

function click(event: MouseEvent) {
  if (event.detail === 0) { poke(); return; }
  if (event.detail === 1) clickTimer = setTimeout(poke, 265);
}

function stopLaugh() {
  clearTimeout(actionTimer);
  laughing = false;
  state.value = "idle";
  laughUrl.value = "";
  audio?.pause();
  if (audio) audio.currentTime = 0;
  message.value = "哈哈哈哈哈……蛙缓一缓。";
}

function laugh() {
  clearTimeout(clickTimer);
  if (laughing) { stopLaugh(); return; }
  clearTimeout(actionTimer);
  laughing = true;
  state.value = "idle";
  message.value = "哈哈哈哈哈哈哈哈！";
  laughUrl.value = `${assets}laugh.webp?v=${++sequence}`;
  // Sound is enabled by default, but requires a deliberate double-click.
  if (audio) { audio.currentTime = 0; void audio.play().catch(() => {}); }
}

function showLaugh() {
  if (!laughing) return;
  state.value = "laugh";
  actionTimer = setTimeout(stopLaugh, 14600);
}

function follow(event: PointerEvent) {
  if (!frog.value || !frog.value.offsetWidth || laughing) return;
  const box = frog.value.getBoundingClientRect();
  const clamp = (n: number) => Math.max(-1, Math.min(1, n));
  const x = clamp((event.clientX - box.left - box.width * .47) / (box.width * 1.5));
  const y = clamp((event.clientY - box.top - box.height * .07) / (box.height * 1.4));
  frog.value.style.setProperty("--frog-lean", `${x * 2.5}deg`);
  frog.value.style.setProperty("--eye-x", `${x * box.width * .011}px`);
  frog.value.style.setProperty("--eye-y", `${y * box.width * .011}px`);
}

function blink() {
  if (!laughing && state.value === "idle" && frog.value?.offsetWidth) {
    state.value = "blink";
    actionTimer = setTimeout(() => { state.value = "idle"; }, 150);
  }
  blinkTimer = setTimeout(blink, 4000 + Math.random() * 4000);
}

onMounted(() => {
  audio = new Audio(`${assets}laugh.m4a`);
  audio.preload = "none";
  audio.volume = .65;
  window.addEventListener("pointermove", follow, { passive: true });
  blinkTimer = setTimeout(blink, 3600);
  talkTimer = setInterval(() => { if (!laughing) message.value = sample(lines); }, 22000);
});

onUnmounted(() => {
  window.removeEventListener("pointermove", follow);
  clearTimeout(clickTimer); clearTimeout(actionTimer); clearTimeout(blinkTimer); clearInterval(talkTimer);
  audio?.pause();
});
</script>

<template>
  <aside class="naiwa" aria-label="奶蛙看板宠物">
    <p class="bubble" aria-live="polite">{{ message }}</p>
    <button ref="frog" class="frog" type="button" :data-state="state" :data-ready="idleReady" aria-label="奶蛙，单击互动，双击大笑" @click="click" @dblclick="laugh">
      <span class="shadow" aria-hidden="true" />
      <span class="lean"><span class="pose">
        <img class="sprite idle" :src="`${assets}idle.webp`" width="643" height="824" alt="奶蛙" draggable="false" fetchpriority="high" @load="idleReady = true" />
        <span class="iris" aria-hidden="true"><span class="pupil" /></span>
        <span class="eyelid" aria-hidden="true" />
        <img v-if="laughUrl" class="sprite laughter" :src="laughUrl" width="384" height="492" alt="" draggable="false" @load="showLaugh" @error="stopLaugh" />
      </span></span>
    </button>
  </aside>
</template>

<style scoped>
.naiwa { position: fixed; right: clamp(20px, 4vw, 58px); bottom: 24px; z-index: 10; width: 178px; display: flex; flex-direction: column; align-items: center; pointer-events: none; }
.bubble { position: relative; width: max-content; max-width: 190px; margin: 0 0 12px; padding: 10px 15px; border-radius: 15px; background-color: var(--background-color); color: var(--font-color); box-shadow: var(--card-shadow); backdrop-filter: blur(14px); text-align: center; line-height: 1.5; font-size: 13px; transition: background-color .3s, color .3s; }
.bubble::after { content: ""; position: absolute; width: 10px; height: 10px; left: calc(50% - 5px); bottom: -5px; transform: rotate(45deg); border-radius: 0 0 3px 0; background-color: var(--background-color); backdrop-filter: blur(14px); }
.frog { position: relative; display: block; width: 100%; aspect-ratio: 643 / 824; padding: 0; border: 0; background: transparent; pointer-events: auto; cursor: pointer; touch-action: manipulation; user-select: none; }
.frog:focus-visible { outline: 2px solid var(--font-color); outline-offset: 2px; border-radius: 20px; }
.shadow { position: absolute; bottom: 0; left: 31%; width: 48%; height: 4%; border-radius: 50%; background: var(--font-color); opacity: .18; filter: blur(5px); }
.lean, .pose { position: absolute; inset: 0; transform-origin: 54% 97%; }
.lean { transform: rotate(var(--frog-lean, 0deg)); transition: transform .18s ease-out; }
.pose { animation: breathe 3.6s ease-in-out infinite; }
.sprite { display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.iris, .eyelid { position: absolute; left: 43.4%; top: 4.02%; width: 7.2%; aspect-ratio: 1; border-radius: 50%; }
.frog[data-ready="false"] :is(.iris,.eyelid) { display: none; }
.iris { overflow: hidden; background: radial-gradient(circle at 36% 28%,#bcdd8d,#82a859 42%,#53713a 78%,#374b2b); }
.pupil { position: absolute; top: 21.5%; left: 21.5%; width: 57%; height: 57%; border-radius: 50%; background: radial-gradient(circle at 38% 30%,#293a2b,#09120d 63%); transform: translate(var(--eye-x,0px),var(--eye-y,0px)); transition: transform .12s ease-out; }
.pupil::after { content: ""; position: absolute; top: 14%; left: 14%; width: 20%; height: 20%; border-radius: 50%; background: #fff9; }
.eyelid { opacity: 0; background: #efb83d; }
.eyelid::after { content: ""; position: absolute; top: 49%; left: 14%; width: 72%; height: 1px; background: #57451d; }
.frog[data-state="blink"] .eyelid { opacity: 1; }
.frog[data-state="poke"] .pose { animation: poke .46s ease-out; }
.frog[data-state="laugh"] .pose { animation: none; }
.frog[data-state="laugh"] :is(.idle,.iris,.eyelid) { display: none; }
.laughter { position: absolute; inset: 0; display: none; }
.frog[data-state="laugh"] .laughter { display: block; }
@keyframes breathe { 0%,100% {transform: scale(1);} 50% {transform: scale(1.012,.987);} }
@keyframes poke { 0%,100% {transform: scale(1);} 24% {transform: scale(1.09,.89) rotate(-2deg);} 55% {transform: scale(.95,1.035) rotate(2deg);} }
@media (max-width: 760px) { .naiwa { display: none; } }
@media (prefers-reduced-motion: reduce) { .pose { animation: none; } .lean,.pupil { transition: none; } }
</style>

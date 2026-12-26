<script lang="ts" setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { Icon } from "@iconify/vue";
import { describeWeather, type LocalWeather } from "../interfaces/weather";

const weather = ref<LocalWeather | null>(null);
const condition = computed(() => weather.value && describeWeather(weather.value));
const time = ref<string>("07:21");
const date = ref<string>("1919-08-10");
const loading = ref(true);

function dayProgress() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const passedMs = now.getTime() - start.getTime();
  const totalMs = end.getTime() - start.getTime();
  return { passed: passedMs, total: totalMs };
}

function monthProgress() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
  const passedMs = now.getTime() - start.getTime();
  const totalMs = end.getTime() - start.getTime();
  const totalDays = end.getDate();
  const passedDays = now.getDate();
  return { passed: passedDays, total: totalDays, passedMs, totalMs };
}

function yearProgress() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
  const passedMs = now.getTime() - start.getTime();
  const totalMs = end.getTime() - start.getTime();
  const totalDays =
    Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const passedDays =
    Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return { passed: passedDays, total: totalDays, passedMs, totalMs };
}

// 新增：计算本周进度
function weekProgress() {
  const now = new Date();
  const dayOfWeek = (now.getDay() + 6) % 7; // 周一是第一天
  const start = new Date(now);
  start.setDate(now.getDate() - dayOfWeek);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const passedMs = now.getTime() - start.getTime();
  const totalMs = end.getTime() - start.getTime();

  const passedDays = Math.floor(passedMs / (1000 * 60 * 60 * 24)) + 1;
  const totalDays = 7;

  return { passed: passedDays, total: totalDays, passedMs, totalMs };
}

function updateTimeDate() {
  const now = new Date();
  time.value = now.toLocaleTimeString("zh-CN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
  const y = now.getFullYear();
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const d = now.getDate().toString().padStart(2, "0");
  const w = now.toLocaleDateString("zh-CN", { weekday: "short" });
  date.value = `${y}-${m}-${d} ${w}`;
}

async function refreshWeather() {
  loading.value = true;
  weather.value = null;

  try {
    const response = await fetch("/api/weather");
    if (!response.ok) throw new Error("天气请求失败");
    weather.value = await response.json();
  } catch {
    // 网络或天气接口偶发失败时自动重试一次。
    if (!retried) {
      retried = true;
      retryTimer = window.setTimeout(() => {
        retryTimer = undefined;
        refreshWeather();
      }, 5000);
    }
  } finally {
    loading.value = false;
  }
}

const dayProg = computed(() => {
  const { passed, total } = dayProgress();
  const percent = (passed / total) * 100;
  return {
    passedHours: (passed / (1000 * 60 * 60)).toFixed(0),
    totalHours: 24,
    percent: percent.toFixed(2),
  };
});

const monthProg = computed(() => {
  const { passed, total } = monthProgress();
  const percent = (passed / total) * 100;
  return {
    passedDays: passed,
    totalDays: total,
    percent: percent.toFixed(2),
  };
});

const yearProg = computed(() => {
  const { passed, total } = yearProgress();
  const percent = (passed / total) * 100;
  return {
    passedDays: passed,
    totalDays: total,
    percent: percent.toFixed(2),
  };
});

// 新增本周计算属性
const weekProg = computed(() => {
  const { passed, total } = weekProgress();
  const percent = (passed / total) * 100;
  return {
    passedDays: passed,
    totalDays: total,
    percent: percent.toFixed(2),
  };
});

// 计时器与自动重试都要在卸载时收掉，否则组件反复挂载会叠出多个定时器
let clockTimer: number | undefined;
let retryTimer: number | undefined;
let retried = false;

onMounted(() => {
  updateTimeDate();
  clockTimer = window.setInterval(updateTimeDate, 1000);
  refreshWeather();
});

onUnmounted(() => {
  if (clockTimer !== undefined) window.clearInterval(clockTimer);
  if (retryTimer !== undefined) window.clearTimeout(retryTimer);
});
</script>

<template>
  <div class="flip-container">
    <div class="clock-weather card">
      <div class="front">
        <div class="clock">
          <div class="time">{{ time }}</div>
          <div class="date">{{ date }}</div>
        </div>
        <div class="weather">
          <Icon
            :icon="condition?.icon ?? (loading ? 'mdi:cloud-outline' : 'mdi:cloud-off-outline')"
            class="weather-icon"
            width="30px"
            height="30px"
          />
          <div class="weather-text" aria-live="polite">
            <div class="city" :title="weather?.city">
              {{ weather?.city ?? (loading ? "获取中..." : "天气获取失败") }}
            </div>
            <div v-if="weather && condition" class="temperature">
              {{ condition.text }} {{ weather.temperature }}°C
            </div>
            <div v-else class="temperature">--°C</div>
            <a
              v-if="weather"
              class="weather-source"
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              title="天气数据来源"
            >Open-Meteo</a>
          </div>
          <button
            class="refresh-btn"
            :class="{ 'refresh-btn-visible': !loading && !weather }"
            @click="refreshWeather"
            :disabled="loading"
            title="刷新天气"
            aria-label="刷新天气"
          >
            <Icon icon="mdi:refresh" width="20" height="20" />
          </button>
        </div>
      </div>

      <div class="back">
        <div class="time-during-item">
          <Icon icon="solar:sun-bold" width="16" height="16" />
          <span class="time-during-text">
            今日已过去 {{ dayProg.passedHours }} / {{ dayProg.totalHours }} 小时
          </span>
          <div class="time-during-bar">
            <div
              class="time-during-bar-inner"
              :style="{ width: dayProg.percent + '%' }"
            ></div>
          </div>
        </div>
        <div class="time-during-item">
          <Icon icon="lets-icons:date-fill" width="16" height="16" />
          <span class="time-during-text">
            本周已过去 {{ weekProg.passedDays }} / {{ weekProg.totalDays }} 天
          </span>
          <div class="time-during-bar">
            <div
              class="time-during-bar-inner"
              :style="{ width: weekProg.percent + '%' }"
            ></div>
          </div>
        </div>
        <div class="time-during-item">
          <Icon icon="mynaui:moon-solid" width="16" height="16" />
          <span class="time-during-text">
            本月已过去 {{ monthProg.passedDays }} / {{ monthProg.totalDays }} 天
          </span>
          <div class="time-during-bar">
            <div
              class="time-during-bar-inner"
              :style="{ width: monthProg.percent + '%' }"
            ></div>
          </div>
        </div>
        <div class="time-during-item">
          <Icon icon="material-symbols:star-rounded" width="16" height="16" />
          <span class="time-during-text">
            本年已过去 {{ yearProg.passedDays }} / {{ yearProg.totalDays }} 天
          </span>
          <div class="time-during-bar">
            <div
              class="time-during-bar-inner"
              :style="{ width: yearProg.percent + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flip-container {
  width: 280px;
  height: 150px;
  /* perspective: 1000px; */
  position: relative;
}

.clock-weather.card {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  transition: transform 1s, color 0.3s, background-color 0.3s;
  transform-style: preserve-3d;
  position: relative;
}

.flip-container:hover .clock-weather.card {
  transform: rotateY(-180deg);
}

.front,
.back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  display: flex;
  flex-wrap: wrap;
  left: 0;
  top: 0;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  padding: 15px;
}

.front {
  transform: rotateY(0deg);
  text-align: center;
}

.back {
  transform: rotateY(180deg);
}

/* 你已有的样式保留 */
.weather {
  display: flex;
  justify-content: center;
  align-items: center;
}
.weather-text {
  line-height: 22px;
  margin-left: 5px;
  margin-right: 10px;
}
.weather-source {
  display: block;
  color: inherit;
  font-size: 10px;
  line-height: 12px;
  text-decoration: underline;
}
.time {
  font-size: 30px;
  font-weight: 600;
  line-height: 32px;
}
.date {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: clip;
}
.temperature,
.city {
  /* “重庆 两江新区”这种省+区全名要 101px 左右，90px 会被截成“重庆 两江…”，
     卡片内宽 150px 减去图标和边距后正好放得下 104px */
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.refresh-btn {
  background: transparent;
  border: none;
  color: var(--font-color);
  cursor: pointer;
  margin: 8px;
  height: 24px;
  display: flex;
  align-items: center;
  padding: 0;
  transition: 0.3s;
  display: none;
}
/* 平时不占位，天气失败时才露出来，给用户一个手动重试的入口 */
.refresh-btn-visible {
  display: flex;
}
.refresh-btn:hover:not(:disabled) {
  color: var(--font-color-hover);
  outline: none;
}
.refresh-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.time-during-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}
.time-during-text {
  margin-left: 5px;
}
.time-during-text {
  font-size: 11px;
}
.time-during-bar {
  width: 100%;
  height: 2px;
  background-color: var(--background-color);
  margin: 2px 0;
  position: relative;
}
.time-during-bar-inner {
  height: 100%;
  background-color: var(--font-color);
  position: absolute;
  left: 0;
  top: 0;
}
@media screen and (max-width: 800px) {
  .flip-container {
    width: 180px;
  }
  .temperature,
  .city {
    max-width: 104px;
  }
}
@media screen and (max-width: 500px) {
  .flip-container {
    width: calc(100vw - 40px);
    height: 110px;
  }
  .clock-weather.card {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .front {
    flex-direction: row;
    justify-content: flex-start;
  }
  .clock {
    margin-right: 10px;
    transform: translateY(5px);
    margin-left: auto;
  }
  .weather {
    margin: auto auto auto 0;
  }
}

@media screen and (min-width: 360px) and (max-width: 500px) {
  .back {
    display: grid;
    grid-template-columns: 50% 50%;
    grid-template-rows: 50% 50%;
    padding: 25px 15px;
  }
}

@media screen and (max-width: 360px) {
  .flip-container {
    height: 150px;
  }
  .weather {
    margin: auto !important;
  }
  .clock {
    margin: auto !important;
  }
  .time-during-item {
    padding: 0 5px;
  }
}

@media screen and (max-width: 250px) {
  .time {
    font-size: 24px !important;
  }
  .date {
    max-width: 100px;
  }
}
</style>

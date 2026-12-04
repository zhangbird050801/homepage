export interface LocalWeather {
  city: string;
  temperature: number;
  code: number;
  isDay: boolean;
}

// Open-Meteo 使用 WMO 天气代码。将相近的天气状况共用一个描述和图标。
const weatherConditions: Record<number, [text: string, icon: string]> = {
  1: ["少云", "wi:day-cloudy"],
  2: ["多云", "wi:cloudy"],
  3: ["阴", "wi:cloud"],
  45: ["雾", "wi:fog"],
  48: ["雾凇", "wi:fog"],
  51: ["毛毛雨", "wi:sprinkle"],
  53: ["毛毛雨", "wi:sprinkle"],
  55: ["毛毛雨", "wi:sprinkle"],
  56: ["冻毛毛雨", "wi:sleet"],
  57: ["冻毛毛雨", "wi:sleet"],
  61: ["小雨", "wi:rain"],
  63: ["中雨", "wi:rain"],
  65: ["大雨", "wi:heavy-rain"],
  66: ["冻雨", "wi:sleet"],
  67: ["冻雨", "wi:sleet"],
  71: ["小雪", "wi:snow"],
  73: ["中雪", "wi:snow"],
  75: ["大雪", "wi:snow"],
  77: ["雪粒", "wi:snow"],
  80: ["阵雨", "wi:showers"],
  81: ["阵雨", "wi:showers"],
  82: ["强阵雨", "wi:showers"],
  85: ["阵雪", "wi:snow"],
  86: ["强阵雪", "wi:snow"],
  95: ["雷雨", "wi:thunderstorm"],
  96: ["雷雨伴冰雹", "wi:thunderstorm"],
  99: ["雷雨伴冰雹", "wi:thunderstorm"],
};

export function describeWeather({ code, isDay }: LocalWeather) {
  const [text, icon] = code === 0
    ? ["晴", isDay ? "wi:day-sunny" : "wi:night-clear"]
    : weatherConditions[code] ?? ["天气", "mdi:cloud-outline"];
  return { text, icon };
}

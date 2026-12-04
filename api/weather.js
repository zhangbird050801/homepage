const responseHeaders = { "Cache-Control": "no-store" };

export async function GET(request) {
  const latitude = request.headers.get("x-vercel-ip-latitude");
  const longitude = request.headers.get("x-vercel-ip-longitude");
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (!latitude || !longitude || !Number.isFinite(lat) || !Number.isFinite(lon)
      || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ error: "无法判断所在地区" }, { status: 422, headers: responseHeaders });
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: lat.toFixed(1),
    longitude: lon.toFixed(1),
    current: "temperature_2m,weather_code,is_day",
  }).toString();

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error("天气服务不可用");
    const { current } = await response.json();
    if (!Number.isFinite(current?.temperature_2m) || !Number.isInteger(current?.weather_code)) {
      throw new Error("天气数据不完整");
    }

    const city = request.headers.get("x-vercel-ip-city");
    return Response.json({
      city: city ? decodeURIComponent(city) : "附近",
      temperature: current.temperature_2m,
      code: current.weather_code,
      isDay: current.is_day === 1,
    }, { headers: responseHeaders });
  } catch {
    return Response.json({ error: "暂时无法获取天气" }, { status: 502, headers: responseHeaders });
  }
}

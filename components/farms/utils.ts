import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Cloudy,
  Droplet,
  Snowflake,
  Sun,
  type LucideIcon,
} from "lucide-react-native";

type WeatherIconName = LucideIcon;
type WeatherInfo = { icon: WeatherIconName; label: string };

const WMO_WEATHER: Record<number, WeatherInfo> = {
  0: { icon: Sun, label: "Clear sky" },
  1: { icon: Sun, label: "Mainly clear" },
  2: { icon: CloudSun, label: "Partly cloudy" },
  3: { icon: Cloudy, label: "Overcast" },
  45: { icon: Cloud, label: "Fog" },
  48: { icon: Cloud, label: "Rime fog" },
  51: { icon: Droplet, label: "Light drizzle" },
  53: { icon: Droplet, label: "Moderate drizzle" },
  55: { icon: Droplet, label: "Dense drizzle" },
  56: { icon: CloudRain, label: "Light freezing drizzle" },
  57: { icon: CloudRain, label: "Dense freezing drizzle" },
  61: { icon: CloudRain, label: "Slight rain" },
  63: { icon: CloudRain, label: "Moderate rain" },
  65: { icon: CloudRain, label: "Heavy rain" },
  66: { icon: CloudRain, label: "Light freezing rain" },
  67: { icon: CloudRain, label: "Heavy freezing rain" },
  71: { icon: Snowflake, label: "Slight snowfall" },
  73: { icon: Snowflake, label: "Moderate snowfall" },
  75: { icon: Snowflake, label: "Heavy snowfall" },
  77: { icon: Snowflake, label: "Snow grains" },
  80: { icon: CloudRain, label: "Slight rain showers" },
  81: { icon: CloudRain, label: "Moderate rain showers" },
  82: { icon: CloudRain, label: "Violent rain showers" },
  85: { icon: Snowflake, label: "Slight snow showers" },
  86: { icon: Snowflake, label: "Heavy snow showers" },
  95: { icon: CloudLightning, label: "Thunderstorm" },
  96: { icon: CloudLightning, label: "Thunderstorm with slight hail" },
  99: { icon: CloudLightning, label: "Thunderstorm with heavy hail" },
};

export const getWeatherInfo = (code: number) => {
  return WMO_WEATHER[code] ?? { icon: Cloud, label: "Unknown" };
};

export const getDayLabel = (date: Date, index: number) => {
  if (index === 0) return "Today";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
};

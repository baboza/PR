"use client";

import { useState, useEffect } from "react";
import { Cloud, Sun, CloudRain, Wind, AlertTriangle, Loader2 } from "lucide-react";

type WeatherData = {
  temperature: number;
  weathercode: number;
};

type AirQualityData = {
  pm2_5: number;
};

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [aqi, setAqi] = useState<AirQualityData | null>(null);
  const [loading, setLoading] = useState(true);

  // Maha Sarakham coordinates
  const lat = 16.1821;
  const lon = 103.3015;

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Weather
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const weatherJson = await weatherRes.json();
        
        // Fetch Air Quality (PM2.5)
        const aqiRes = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5`);
        const aqiJson = await aqiRes.json();

        if (weatherJson.current_weather) {
          setWeather({
            temperature: Math.round(weatherJson.current_weather.temperature),
            weathercode: weatherJson.current_weather.weathercode,
          });
        }
        
        if (aqiJson.current && aqiJson.current.pm2_5 !== undefined) {
          setAqi({
            pm2_5: Math.round(aqiJson.current.pm2_5),
          });
        }
      } catch (error) {
        console.error("Failed to fetch weather data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Refresh every 30 minutes
    const intervalId = setInterval(fetchData, 30 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center px-6 h-full shrink-0 bg-slate-900 border-r border-white/10 z-10 relative shadow-[10px_0_20px_rgba(0,0,0,0.3)] w-[250px]">
        <Loader2 className="w-5 h-5 animate-spin text-white/50" />
      </div>
    );
  }

  // Determine Weather Icon
  let WeatherIcon = Sun;
  let weatherColor = "text-amber-400";
  if (weather) {
    if (weather.weathercode >= 1 && weather.weathercode <= 3) {
      WeatherIcon = Cloud;
      weatherColor = "text-slate-300";
    } else if (weather.weathercode >= 51 && weather.weathercode <= 99) {
      WeatherIcon = CloudRain;
      weatherColor = "text-blue-400";
    }
  }

  // Determine PM2.5 Status
  let aqiStatus = "Good";
  let aqiColor = "text-emerald-400";
  
  if (aqi) {
    if (aqi.pm2_5 > 150) {
      aqiStatus = "Unhealthy";
      aqiColor = "text-rose-500";
    } else if (aqi.pm2_5 > 50) {
      aqiStatus = "Moderate";
      aqiColor = "text-amber-400";
    }
  }

  return (
    <div className="flex items-center gap-4 px-6 h-full shrink-0 bg-slate-900 border-r border-white/10 z-10 relative shadow-[10px_0_20px_rgba(0,0,0,0.3)]">
      {/* Weather Section */}
      <div className="flex items-center gap-2">
        <WeatherIcon className={`w-6 h-6 ${weatherColor}`} />
        <div className="flex flex-col justify-center">
          <span className="text-xl font-bold text-white tracking-tighter leading-none">
            {weather ? `${weather.temperature}°` : "--°"}
          </span>
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
            Maha Sarakham
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-white/10 mx-1" />

      {/* AQI / PM2.5 Section */}
      <div className="flex items-center gap-2">
        <div className="flex flex-col justify-center">
          <div className="flex items-baseline gap-1 leading-none">
            <span className={`text-xl font-bold ${aqiColor}`}>
              {aqi ? aqi.pm2_5 : "--"}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">µg/m³</span>
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${aqiColor}`}>
            PM2.5 {aqiStatus}
          </span>
        </div>
      </div>
    </div>
  );
}

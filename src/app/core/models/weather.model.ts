export type WeatherCondition = 'sunny' | 'partlyCloudy' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog';

export interface WeatherDay {
  dateIso: string;
  condition: WeatherCondition;
  tempHighC: number;
  tempLowC: number;
  windKmh: number;
  precipChancePercent: number;
}

export interface WeatherForecast {
  regionKey: string;
  updatedAt: number;
  current: WeatherDay & { tempC: number };
  daily: WeatherDay[];
}

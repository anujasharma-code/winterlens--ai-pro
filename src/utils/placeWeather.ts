export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  admin2?: string;
  elevation?: number;
  population?: number;
}

export interface PlaceHourlyPoint {
  timeLabel: string;
  tempC: number;
  visibilityMeters: number;
}

export interface PlaceWeatherResult {
  place: GeocodingResult;
  tempC: number;
  feelsLikeC: number;
  humidityPct: number;
  precipitationMm: number;
  windSpeedKmh: number;
  visibilityMeters: number;
  weatherCode: number;
  weatherLabel: string;
  fogRisk: 'Extreme' | 'High' | 'Moderate' | 'Low';
  winterSafetyTip: string;
  winterSafetyTipHi: string;
  flightStatus: { label: string; labelHi: string; detail: string; detailHi: string; level: 'severe' | 'caution' | 'normal' };
  trainStatus: { label: string; labelHi: string; detail: string; detailHi: string; level: 'severe' | 'caution' | 'normal' };
  observedAt: string;
  hourly: PlaceHourlyPoint[];
}

export function getWmoWeatherLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45) return 'Fog';
  if (code === 48) return 'Freezing Rime Fog';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code === 56 || code === 57) return 'Freezing Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code === 66 || code === 67) return 'Freezing Rain';
  if (code >= 71 && code <= 77) return 'Snowfall';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code === 85 || code === 86) return 'Snow Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Variable Conditions';
}

export function deriveFogRisk(visibilityMeters: number, weatherCode: number): PlaceWeatherResult['fogRisk'] {
  if (visibilityMeters < 150 || weatherCode === 48) return 'Extreme';
  if (visibilityMeters < 500 || weatherCode === 45) return 'High';
  if (visibilityMeters < 1200) return 'Moderate';
  return 'Low';
}

export function deriveWinterSafetyTip(
  tempC: number,
  visibilityMeters: number,
  precipitationMm: number,
  weatherCode: number
): { en: string; hi: string } {
  if (visibilityMeters < 150 || weatherCode === 48) {
    return {
      en: 'Avoid non-essential highway travel. Use low-beam fog lamps, follow road edge lines, and keep at least 5 seconds following distance.',
      hi: 'गैर-जरूरी हाईवे यात्रा से बचें। लो-बीम फॉग लाइट चालू रखें, सड़क की किनारा रेखा देखें और सुरक्षित दूरी बनाए रखें।',
    };
  }
  if (visibilityMeters < 500 || weatherCode === 45) {
    return {
      en: 'Dense winter fog advisory. Slow down early near river basins and open plains, and never use high beams in fog.',
      hi: 'घने कोहरे की चेतावनी। नदी किनारे और खुले मैदानों में गति धीमी रखें, कोहरे में हाई-बीम का उपयोग न करें।',
    };
  }
  if (tempC <= 2 || (weatherCode >= 71 && weatherCode <= 77) || weatherCode === 85 || weatherCode === 86) {
    return {
      en: 'Sub-freezing or snow conditions. Watch for black ice on bridges and shaded turns, wear layered thermal protection, and check tire grip.',
      hi: 'अत्यधिक ठंड या बर्फबारी की स्थिति। पुलों और छायादार मोड़ों पर ब्लैक आइस से सावधान रहें और गर्म परतदार कपड़े पहनें।',
    };
  }
  if (precipitationMm > 0 || (weatherCode >= 51 && weatherCode <= 67)) {
    return {
      en: 'Wet winter roads with possible slick patches. Allow extra braking distance and wear insulated waterproof outerwear.',
      hi: 'भीगी हुई सर्दी की सड़कें फिसलन भरी हो सकती हैं। अतिरिक्त ब्रेकिंग दूरी रखें और वाटरप्रूफ गर्म कपड़े पहनें।',
    };
  }
  if (tempC <= 12) {
    return {
      en: 'Chilly winter air across the plains. Layer up for early morning and late evening hours; carry a light mask if air feels hazy.',
      hi: 'मैदानी इलाकों में ठंडी हवा। सुबह और देर शाम गर्म कपड़े पहनें और धुंध होने पर मास्क का उपयोग करें।',
    };
  }
  return {
    en: 'Clear visibility and comfortable conditions for road, rail, and air travel. Expect cooler temperatures after sunset.',
    hi: 'स्पष्ट दृश्यता और सड़क, रेल व हवाई यात्रा के लिए अनुकूल मौसम। सूर्यास्त के बाद तापमान गिर सकता है।',
  };
}

export function deriveTransitImpact(
  visibilityMeters: number,
  weatherCode: number
): { flightStatus: PlaceWeatherResult['flightStatus']; trainStatus: PlaceWeatherResult['trainStatus'] } {
  if (visibilityMeters < 200 || weatherCode === 48) {
    return {
      flightStatus: {
        label: 'Severe Fog Delays',
        labelHi: 'गंभीर कोहरा देरी',
        detail: 'CAT-III Low Visibility Procedures likely at nearby airports (+40–90m).',
        detailHi: 'नज़दीकी हवाई अड्डों पर CAT-III LVP संभावित (+40–90 मि)।',
        level: 'severe',
      },
      trainStatus: {
        label: 'Fog-PASS · 45–60 km/h',
        labelHi: 'फॉग-पास · 45–60 किमी/घंटा',
        detail: 'Heavy speed restrictions and delays (+60–150m) expected on rail corridors.',
        detailHi: 'रेल मार्गों पर गति सीमा और देरी (+60–150 मि) की संभावना।',
        level: 'severe',
      },
    };
  }
  if (visibilityMeters < 800 || weatherCode === 45) {
    return {
      flightStatus: {
        label: 'Moderate Delays',
        labelHi: 'मध्यम देरी',
        detail: 'Approach spacing active; minor to moderate delays (+15–40m) possible.',
        detailHi: 'कम दृश्यता के कारण उड़ानों में +15–40 मिनट की देरी संभव।',
        level: 'caution',
      },
      trainStatus: {
        label: 'Speed Restricted · 75 km/h',
        labelHi: 'गति सीमित · 75 किमी/घंटा',
        detail: 'Caution order active on foggy blocks; allow +20–50m travel buffer.',
        detailHi: 'कोहरे वाले खंडों में सावधानी आदेश लागू; +20–50 मि अतिरिक्त समय रखें।',
        level: 'caution',
      },
    };
  }
  if (visibilityMeters < 1500) {
    return {
      flightStatus: {
        label: 'Minor Haze',
        labelHi: 'हल्की धुंध',
        detail: 'Light winter mist; operations largely normal with minor sequencing.',
        detailHi: 'हल्की धुंध; उड़ान संचालन सामान्य, मामूली समायोजन संभव।',
        level: 'caution',
      },
      trainStatus: {
        label: 'Normal / Watch',
        labelHi: 'सामान्य / सतर्क',
        detail: 'Mostly on time; monitor early-morning visibility drops.',
        detailHi: 'लगभग समय पर; सुबह की दृश्यता में गिरावट पर नज़र रखें।',
        level: 'normal',
      },
    };
  }
  return {
    flightStatus: {
      label: 'Normal Ops',
      labelHi: 'सामान्य संचालन',
      detail: 'Clear visual approaches; no weather-related delays expected.',
      detailHi: 'स्पष्ट दृश्यता; मौसम से संबंधित देरी की संभावना नहीं।',
      level: 'normal',
    },
    trainStatus: {
      label: 'On Time',
      labelHi: 'समय पर',
      detail: 'Clear signal visibility at sectional speed.',
      detailHi: 'निर्धारित गति पर स्पष्ट सिग्नल दृश्यता।',
      level: 'normal',
    },
  };
}

export function extractHourlySlice(
  times?: string[],
  temps?: number[],
  visibilities?: number[],
  currentTimeIso?: string,
  maxPoints = 8
): PlaceHourlyPoint[] {
  if (!Array.isArray(times) || !Array.isArray(temps) || times.length === 0) {
    return [];
  }

  let startIndex = 0;
  if (currentTimeIso) {
    const targetPrefix = currentTimeIso.slice(0, 13); // YYYY-MM-DDTHH
    const idx = times.findIndex((t) => t.startsWith(targetPrefix));
    if (idx >= 0) startIndex = idx;
  }

  const points: PlaceHourlyPoint[] = [];
  for (let i = startIndex; i < times.length && points.length < maxPoints; i += 2) {
    const rawTime = times[i] || '';
    const timeLabel = rawTime.length >= 16 ? rawTime.slice(11, 16) : rawTime;
    const tempVal = typeof temps[i] === 'number' ? Math.round(temps[i] * 10) / 10 : 0;
    const visVal =
      Array.isArray(visibilities) && typeof visibilities[i] === 'number'
        ? Math.max(0, Math.round(visibilities[i]))
        : 0;
    points.push({ timeLabel, tempC: tempVal, visibilityMeters: visVal });
  }
  return points;
}

export function mapOpenMeteoToPlaceWeather(place: GeocodingResult, raw: any): PlaceWeatherResult {
  const current = raw?.current || {};
  const tempC = typeof current.temperature_2m === 'number' ? Math.round(current.temperature_2m * 10) / 10 : 0;
  const feelsLikeC =
    typeof current.apparent_temperature === 'number'
      ? Math.round(current.apparent_temperature * 10) / 10
      : tempC;
  const humidityPct = typeof current.relative_humidity_2m === 'number' ? Math.round(current.relative_humidity_2m) : 0;
  const precipitationMm =
    typeof current.precipitation === 'number' ? Math.round(current.precipitation * 10) / 10 : 0;
  const windSpeedKmh =
    typeof current.wind_speed_10m === 'number' ? Math.round(current.wind_speed_10m * 10) / 10 : 0;
  const visibilityMeters =
    typeof current.visibility === 'number' ? Math.max(0, Math.round(current.visibility)) : 5000;
  const weatherCode = typeof current.weather_code === 'number' ? current.weather_code : 0;

  const tip = deriveWinterSafetyTip(tempC, visibilityMeters, precipitationMm, weatherCode);
  const transit = deriveTransitImpact(visibilityMeters, weatherCode);
  const hourly = extractHourlySlice(
    raw?.hourly?.time,
    raw?.hourly?.temperature_2m,
    raw?.hourly?.visibility,
    typeof current.time === 'string' ? current.time : undefined
  );

  return {
    place,
    tempC,
    feelsLikeC,
    humidityPct,
    precipitationMm,
    windSpeedKmh,
    visibilityMeters,
    weatherCode,
    weatherLabel: getWmoWeatherLabel(weatherCode),
    fogRisk: deriveFogRisk(visibilityMeters, weatherCode),
    winterSafetyTip: tip.en,
    winterSafetyTipHi: tip.hi,
    flightStatus: transit.flightStatus,
    trainStatus: transit.trainStatus,
    observedAt: typeof current.time === 'string' ? current.time : new Date().toISOString(),
    hourly,
  };
}

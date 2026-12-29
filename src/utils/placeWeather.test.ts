import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveFogRisk,
  deriveTransitImpact,
  deriveWinterSafetyTip,
  extractHourlySlice,
  getWmoWeatherLabel,
  mapOpenMeteoToPlaceWeather,
} from './placeWeather';

test('getWmoWeatherLabel and deriveFogRisk classify fog and snow codes cleanly', () => {
  assert.equal(getWmoWeatherLabel(45), 'Fog');
  assert.equal(getWmoWeatherLabel(48), 'Freezing Rime Fog');
  assert.equal(getWmoWeatherLabel(73), 'Snowfall');
  assert.equal(deriveFogRisk(90, 0), 'Extreme');
  assert.equal(deriveFogRisk(2000, 45), 'High');
  assert.equal(deriveFogRisk(800, 2), 'Moderate');
  assert.equal(deriveFogRisk(5000, 0), 'Low');
});

test('deriveWinterSafetyTip prioritizes dense fog, sub-freezing snow, and rain', () => {
  assert.match(deriveWinterSafetyTip(10, 100, 0, 45).en, /low-beam fog lamps/i);
  assert.match(deriveWinterSafetyTip(-1, 2000, 0, 73).en, /black ice/i);
  assert.match(deriveWinterSafetyTip(9, 3000, 2.5, 61).en, /Wet winter roads/i);
  assert.match(deriveWinterSafetyTip(20, 8000, 0, 0).en, /Clear visibility/i);
});

test('deriveTransitImpact reflects flight and rail operational impact', () => {
  const severe = deriveTransitImpact(120, 45);
  assert.equal(severe.flightStatus.level, 'severe');
  assert.equal(severe.trainStatus.level, 'severe');

  const caution = deriveTransitImpact(600, 45);
  assert.equal(caution.flightStatus.level, 'caution');
  assert.equal(caution.trainStatus.level, 'caution');

  const clear = deriveTransitImpact(5000, 0);
  assert.equal(clear.flightStatus.level, 'normal');
  assert.equal(clear.trainStatus.level, 'normal');
});

test('extractHourlySlice aligns to current hour and samples every 2 hours', () => {
  const times = Array.from({ length: 24 }, (_, i) => `2026-12-18T${String(i).padStart(2, '0')}:00`);
  const temps = times.map((_, i) => 10 + i * 0.5);
  const vis = times.map((_, i) => 1000 + i * 200);

  const slice = extractHourlySlice(times, temps, vis, '2026-12-18T06:15', 4);
  assert.equal(slice.length, 4);
  assert.deepEqual(
    slice.map((p) => p.timeLabel),
    ['06:00', '08:00', '10:00', '12:00']
  );
  assert.equal(slice[0].tempC, 13);
  assert.equal(slice[0].visibilityMeters, 2200);
});

test('mapOpenMeteoToPlaceWeather maps raw Open-Meteo response fields', () => {
  const result = mapOpenMeteoToPlaceWeather(
    { id: 1, name: 'Jaipur', latitude: 26.91, longitude: 75.79, admin1: 'Rajasthan', country: 'India' },
    {
      current: {
        time: '2026-12-18T07:00',
        temperature_2m: 9.44,
        apparent_temperature: 7.82,
        relative_humidity_2m: 92,
        precipitation: 0,
        weather_code: 45,
        wind_speed_10m: 4.56,
        visibility: 280,
      },
      hourly: {
        time: ['2026-12-18T07:00', '2026-12-18T09:00', '2026-12-18T11:00'],
        temperature_2m: [9.4, 12.1, 16.5],
        visibility: [280, 900, 3200],
      },
    }
  );

  assert.equal(result.tempC, 9.4);
  assert.equal(result.feelsLikeC, 7.8);
  assert.equal(result.humidityPct, 92);
  assert.equal(result.windSpeedKmh, 4.6);
  assert.equal(result.visibilityMeters, 280);
  assert.equal(result.fogRisk, 'High');
  assert.equal(result.weatherLabel, 'Fog');
  assert.equal(result.hourly.length, 2);
});

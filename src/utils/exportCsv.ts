import { WeatherLocation } from '../data/weatherData';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  // Neutralize spreadsheet formula prefixes
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportWeatherToCsv(location: WeatherLocation) {
  const headers = [
    'Location',
    'Region',
    'Country',
    'Temperature (°C)',
    'Feels Like (°C)',
    'Humidity (%)',
    'Wind Speed (km/h)',
    'Wind Direction',
    'Visibility (m)',
    'Pressure (hPa)',
    'Condition',
    'Fog Risk',
    'Last Updated'
  ];

  const row = [
    escapeCsvCell(location.name),
    escapeCsvCell(location.region),
    escapeCsvCell(location.country),
    location.temp,
    location.feelsLike,
    location.humidity,
    location.windSpeed,
    escapeCsvCell(location.windDirection),
    location.visibility,
    location.pressure,
    escapeCsvCell(location.condition),
    escapeCsvCell(location.fogRisk),
    escapeCsvCell(location.lastUpdated)
  ];

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.join(',')].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `winterlens_weather_${location.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export type AirportCode = 'DEL' | 'CCU' | 'BLR' | 'BOM';

export type AirportOpsStatus = 'Severe Delay' | 'Major Delay' | 'Moderate Delay' | 'Minor Delay' | 'Normal';

export type TrainOpsStatus = 'Delayed' | 'Speed Restricted' | 'On Time';

export interface WeatherObservation {
  visibilityMeters: number;
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
  weatherCode: number;
}

export interface AirportDefinition {
  code: AirportCode;
  name: string;
  city: string;
  lat: number;
  lon: number;
  catCapability: 'CAT-III B' | 'CAT-II' | 'CAT-I';
  runwayCount: number;
}

export interface AirportAdvisory extends AirportDefinition {
  visibilityMeters: number;
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
  weatherCode: number;
  weatherLabel: string;
  ilsCategory: string;
  status: AirportOpsStatus;
  avgDelayMins: number;
  maxDelayMins: number;
  lvpActive: boolean;
  advisoryNote: string;
  advisoryNoteHi: string;
}

export interface RailHubDefinition {
  code: 'NDLS' | 'CNB' | 'LKO' | 'PRYJ' | 'UMB' | 'ASR';
  name: string;
  lat: number;
  lon: number;
}

export interface TrainDefinition {
  number: string;
  name: string;
  route: string;
  corridor: RailHubDefinition['code'][];
  maxNormalSpeedKmh: number;
  division: string;
}

export interface TrainAdvisory extends TrainDefinition {
  lowestVisibilityMeters: number;
  affectedHub: RailHubDefinition['code'];
  affectedHubName: string;
  temperatureC: number;
  humidityPct: number;
  weatherCode: number;
  status: TrainOpsStatus;
  delayMins: number;
  speedCapKmh: number;
  fogDeviceActive: boolean;
  advisoryNote: string;
  advisoryNoteHi: string;
}

export interface TransitAdvisoryPayload {
  source: 'open-meteo-live' | 'baseline-protocol';
  fetchedAt: string;
  summary: {
    delayedAirports: number;
    lvpAirports: number;
    affectedTrains: number;
    delayedTrains: number;
    avgTrainDelayMins: number;
    worstAirportCode: AirportCode;
  };
  airports: AirportAdvisory[];
  trains: TrainAdvisory[];
}

export const MAJOR_AIRPORTS: AirportDefinition[] = [
  {
    code: 'DEL',
    name: 'Indira Gandhi Intl',
    city: 'New Delhi',
    lat: 28.5562,
    lon: 77.1,
    catCapability: 'CAT-III B',
    runwayCount: 4,
  },
  {
    code: 'CCU',
    name: 'Netaji Subhas Chandra Bose Intl',
    city: 'Kolkata',
    lat: 22.6547,
    lon: 88.4467,
    catCapability: 'CAT-III B',
    runwayCount: 2,
  },
  {
    code: 'BLR',
    name: 'Kempegowda Intl',
    city: 'Bengaluru',
    lat: 13.1986,
    lon: 77.7066,
    catCapability: 'CAT-III B',
    runwayCount: 2,
  },
  {
    code: 'BOM',
    name: 'Chhatrapati Shivaji Maharaj Intl',
    city: 'Mumbai',
    lat: 19.0896,
    lon: 72.8656,
    catCapability: 'CAT-I',
    runwayCount: 2,
  },
];

export const NORTHERN_RAIL_HUBS: RailHubDefinition[] = [
  { code: 'NDLS', name: 'New Delhi', lat: 28.6419, lon: 77.2193 },
  { code: 'CNB', name: 'Kanpur Central', lat: 26.4539, lon: 80.351 },
  { code: 'LKO', name: 'Lucknow NR', lat: 26.8318, lon: 80.9191 },
  { code: 'PRYJ', name: 'Prayagraj Jn', lat: 25.4484, lon: 81.8295 },
  { code: 'UMB', name: 'Ambala Cantt', lat: 30.3375, lon: 76.8278 },
  { code: 'ASR', name: 'Amritsar Jn', lat: 31.6331, lon: 74.8672 },
];

export const NORTHERN_RAILWAY_TRAINS: TrainDefinition[] = [
  {
    number: '12301',
    name: 'Howrah Rajdhani Exp',
    route: 'HWH → NDLS',
    corridor: ['PRYJ', 'CNB', 'NDLS'],
    maxNormalSpeedKmh: 130,
    division: 'Delhi / Prayagraj',
  },
  {
    number: '12423',
    name: 'Dibrugarh Rajdhani Exp',
    route: 'DBRG → NDLS',
    corridor: ['PRYJ', 'CNB', 'NDLS'],
    maxNormalSpeedKmh: 130,
    division: 'Delhi / Prayagraj',
  },
  {
    number: '22436',
    name: 'Vande Bharat Express',
    route: 'NDLS → BSB',
    corridor: ['NDLS', 'CNB', 'PRYJ'],
    maxNormalSpeedKmh: 130,
    division: 'Delhi / Prayagraj',
  },
  {
    number: '12004',
    name: 'Lucknow Swarna Shatabdi',
    route: 'NDLS → LKO',
    corridor: ['NDLS', 'CNB', 'LKO'],
    maxNormalSpeedKmh: 130,
    division: 'Lucknow NR',
  },
  {
    number: '12419',
    name: 'Gomti Express',
    route: 'LKO → NDLS',
    corridor: ['LKO', 'CNB', 'NDLS'],
    maxNormalSpeedKmh: 110,
    division: 'Lucknow NR',
  },
  {
    number: '12497',
    name: 'Shane Punjab Express',
    route: 'NDLS → ASR',
    corridor: ['NDLS', 'UMB', 'ASR'],
    maxNormalSpeedKmh: 110,
    division: 'Ambala / Firozpur',
  },
  {
    number: '12011',
    name: 'Kalka Shatabdi Exp',
    route: 'NDLS → KLK',
    corridor: ['NDLS', 'UMB'],
    maxNormalSpeedKmh: 130,
    division: 'Ambala',
  },
  {
    number: '12391',
    name: 'Shramjeevi Express',
    route: 'RGD → NDLS',
    corridor: ['LKO', 'NDLS'],
    maxNormalSpeedKmh: 110,
    division: 'Lucknow NR',
  },
  {
    number: '12417',
    name: 'Prayagraj Express',
    route: 'PRYJ → NDLS',
    corridor: ['PRYJ', 'CNB', 'NDLS'],
    maxNormalSpeedKmh: 130,
    division: 'Prayagraj / Delhi',
  },
  {
    number: '12951',
    name: 'Mumbai Tejas Rajdhani',
    route: 'MMCT → NDLS',
    corridor: ['NDLS'],
    maxNormalSpeedKmh: 130,
    division: 'Delhi',
  },
];

export function describeWeatherCode(code: number): string {
  if (code === 48) return 'Rime Fog';
  if (code === 45) return 'Fog';
  if (code >= 95) return 'Thunderstorm';
  if (code >= 71 && code <= 77) return 'Snowfall';
  if (code >= 51 && code <= 67) return 'Drizzle / Rain';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code === 3) return 'Overcast';
  if (code === 2) return 'Partly Cloudy';
  if (code === 1) return 'Mainly Clear';
  return 'Clear';
}

/**
 * Evaluates effective visibility accounting for explicit fog weather codes
 * when upstream visibility sensors report optimistic horizontal ranges.
 */
export function getEffectiveVisibility(obs: WeatherObservation): number {
  const raw = Number.isFinite(obs.visibilityMeters) ? Math.max(0, Math.round(obs.visibilityMeters)) : 1000;
  if (obs.weatherCode === 48) {
    return Math.min(raw, 120);
  }
  if (obs.weatherCode === 45) {
    return Math.min(raw, 350);
  }
  if (obs.humidityPct >= 95 && obs.windSpeedKmh <= 6 && obs.temperatureC <= 14) {
    return Math.min(raw, 450);
  }
  return raw;
}

export function evaluateAirportAdvisory(
  airport: AirportDefinition,
  obs: WeatherObservation
): AirportAdvisory {
  const vis = getEffectiveVisibility(obs);
  const weatherLabel = describeWeatherCode(obs.weatherCode);

  let ilsCategory = 'VFR';
  let status: AirportOpsStatus = 'Normal';
  let avgDelayMins = 0;
  let maxDelayMins = 0;
  let lvpActive = false;
  let advisoryNote = 'Normal departures and arrivals across active runways.';
  let advisoryNoteHi = 'सक्रिय रनवे पर प्रस्थान और आगमन सामान्य हैं।';

  if (vis < 50) {
    ilsCategory = 'CAT-III C';
    status = 'Severe Delay';
    avgDelayMins = 75;
    maxDelayMins = 135;
    lvpActive = true;
    advisoryNote = 'Near-zero visibility. Departures held; CAT-III compliant landings only.';
    advisoryNoteHi = 'लगभग शून्य दृश्यता। प्रस्थान रोके गए; केवल CAT-III सक्षम विमानों की लैंडिंग।';
  } else if (vis < 200) {
    ilsCategory = 'CAT-III B';
    status = 'Major Delay';
    avgDelayMins = airport.catCapability === 'CAT-III B' ? 42 : 68;
    maxDelayMins = airport.catCapability === 'CAT-III B' ? 85 : 120;
    lvpActive = true;
    advisoryNote =
      airport.catCapability === 'CAT-III B'
        ? 'Low Visibility Procedures active. Expect CAT-III B spacing delays and re-sequencing.'
        : 'Below CAT-I minimums. Expect diversions or extended holding delays.';
    advisoryNoteHi =
      airport.catCapability === 'CAT-III B'
        ? 'लो विज़िबिलिटी प्रोसीजर सक्रिय। CAT-III B के कारण देरी की संभावना।'
        : 'CAT-I न्यूनतम से कम दृश्यता। डायवर्ज़न या लंबी देरी संभव।';
  } else if (vis < 350) {
    ilsCategory = 'CAT-III A';
    status = 'Moderate Delay';
    avgDelayMins = airport.catCapability === 'CAT-III B' ? 28 : 48;
    maxDelayMins = airport.catCapability === 'CAT-III B' ? 55 : 90;
    lvpActive = true;
    advisoryNote = 'Dense haze/fog restricting arrival slots under Low Visibility Procedures.';
    advisoryNoteHi = 'घने कोहरे के कारण लो विज़िबिलिटी प्रोसीजर लागू, आगमन में देरी।';
  } else if (vis < 550) {
    ilsCategory = 'CAT-II';
    status = 'Minor Delay';
    avgDelayMins = 18;
    maxDelayMins = 35;
    lvpActive = true;
    advisoryNote = 'Moderate fog advisory. Non-CAT-II/III equipped flights may experience waits.';
    advisoryNoteHi = 'मध्यम कोहरा परामर्श। गैर-CAT-II/III उड़ानों में प्रतीक्षा संभव।';
  } else if (vis < 800 || obs.weatherCode === 45 || obs.weatherCode === 48) {
    ilsCategory = 'CAT-I (LVP)';
    status = 'Minor Delay';
    avgDelayMins = 12;
    maxDelayMins = 25;
    lvpActive = true;
    advisoryNote = 'Low Visibility Procedures precautionary rollout. Monitor gate updates.';
    advisoryNoteHi = 'एहतियाती लो विज़िबिलिटी संचालन। गेट अपडेट जांचते रहें।';
  } else if (vis < 1500) {
    ilsCategory = 'CAT-I';
    status = 'Minor Delay';
    avgDelayMins = 5;
    maxDelayMins = 15;
    lvpActive = false;
    advisoryNote = 'Light winter mist. Minimal approach spacing adjustments expected.';
    advisoryNoteHi = 'हल्की सर्दी की धुंध। आगमन में मामूली समायोजन संभव।';
  }

  return {
    ...airport,
    visibilityMeters: vis,
    temperatureC: Math.round(obs.temperatureC * 10) / 10,
    humidityPct: Math.round(obs.humidityPct),
    windSpeedKmh: Math.round(obs.windSpeedKmh * 10) / 10,
    weatherCode: obs.weatherCode,
    weatherLabel,
    ilsCategory,
    status,
    avgDelayMins,
    maxDelayMins,
    lvpActive,
    advisoryNote,
    advisoryNoteHi,
  };
}

export function evaluateTrainAdvisory(
  train: TrainDefinition,
  hubObservations: Record<RailHubDefinition['code'], WeatherObservation>
): TrainAdvisory {
  let affectedHub = train.corridor[0];
  let worstObs = hubObservations[affectedHub];
  let lowestVisibilityMeters = getEffectiveVisibility(worstObs);

  for (const hubCode of train.corridor.slice(1)) {
    const candidateObs = hubObservations[hubCode];
    const candidateVis = getEffectiveVisibility(candidateObs);
    if (candidateVis < lowestVisibilityMeters) {
      lowestVisibilityMeters = candidateVis;
      affectedHub = hubCode;
      worstObs = candidateObs;
    }
  }

  const hubDef = NORTHERN_RAIL_HUBS.find((h) => h.code === affectedHub);
  const affectedHubName = hubDef ? hubDef.name : affectedHub;

  let status: TrainOpsStatus = 'On Time';
  let delayMins = 0;
  let speedCapKmh = train.maxNormalSpeedKmh;
  let fogDeviceActive = false;
  let advisoryNote = 'Running at sectional speed with clear signal visibility.';
  let advisoryNoteHi = 'सामान्य गति से संचालन, सिग्नल दृश्यता स्पष्ट।';

  // Use deterministic small variation based on train number so corridor trains show realistic spread
  const trainSpread = (Number(train.number) % 5) * 10;

  if (lowestVisibilityMeters < 100) {
    status = 'Delayed';
    speedCapKmh = 45;
    delayMins = 115 + trainSpread;
    fogDeviceActive = true;
    advisoryNote = `Severe fog near ${affectedHubName}. Fog-PASS active; speed capped at 45 km/h.`;
    advisoryNoteHi = `${affectedHubName} के पास घना कोहरा। फॉग-पास सक्रिय; गति सीमा 45 किमी/घंटा।`;
  } else if (lowestVisibilityMeters < 250) {
    status = 'Delayed';
    speedCapKmh = 60;
    delayMins = 65 + trainSpread;
    fogDeviceActive = true;
    advisoryNote = `Dense fog on ${affectedHubName} block. Fog-PASS active; speed capped at 60 km/h.`;
    advisoryNoteHi = `${affectedHubName} खंड पर घना कोहरा। फॉग-पास सक्रिय; गति सीमा 60 किमी/घंटा।`;
  } else if (lowestVisibilityMeters < 550) {
    status = 'Delayed';
    speedCapKmh = 75;
    delayMins = 30 + Math.round(trainSpread * 0.6);
    fogDeviceActive = true;
    advisoryNote = `Low visibility caution near ${affectedHubName}. Sectional speed limited to 75 km/h.`;
    advisoryNoteHi = `${affectedHubName} के पास कम दृश्यता चेतावनी। गति सीमा 75 किमी/घंटा।`;
  } else if (lowestVisibilityMeters < 1000) {
    status = 'Speed Restricted';
    speedCapKmh = Math.min(train.maxNormalSpeedKmh, 90);
    delayMins = 15 + Math.round(trainSpread * 0.3);
    fogDeviceActive = true;
    advisoryNote = `Patchy mist near ${affectedHubName}. Moderate caution advised.`;
    advisoryNoteHi = `${affectedHubName} के पास हल्का कोहरा। सावधानीपूर्वक संचालन।`;
  }

  return {
    ...train,
    lowestVisibilityMeters,
    affectedHub,
    affectedHubName,
    temperatureC: Math.round(worstObs.temperatureC * 10) / 10,
    humidityPct: Math.round(worstObs.humidityPct),
    weatherCode: worstObs.weatherCode,
    status,
    delayMins,
    speedCapKmh,
    fogDeviceActive,
    advisoryNote,
    advisoryNoteHi,
  };
}

export function buildTransitAdvisoryPayload(
  airportObservations: Record<AirportCode, WeatherObservation>,
  hubObservations: Record<RailHubDefinition['code'], WeatherObservation>,
  source: TransitAdvisoryPayload['source'],
  fetchedAt: string = new Date().toISOString()
): TransitAdvisoryPayload {
  const airports = MAJOR_AIRPORTS.map((airport) =>
    evaluateAirportAdvisory(airport, airportObservations[airport.code])
  );

  const trains = NORTHERN_RAILWAY_TRAINS.map((train) =>
    evaluateTrainAdvisory(train, hubObservations)
  ).sort((a, b) => b.delayMins - a.delayMins || a.lowestVisibilityMeters - b.lowestVisibilityMeters);

  const delayedAirports = airports.filter((a) => a.avgDelayMins >= 10).length;
  const lvpAirports = airports.filter((a) => a.lvpActive).length;
  const delayedTrainsList = trains.filter((t) => t.status === 'Delayed');
  const affectedTrains = trains.filter((t) => t.status !== 'On Time').length;
  const avgTrainDelayMins =
    trains.length > 0
      ? Math.round(trains.reduce((sum, t) => sum + t.delayMins, 0) / trains.length)
      : 0;

  const worstAirport = [...airports].sort(
    (a, b) => b.avgDelayMins - a.avgDelayMins || a.visibilityMeters - b.visibilityMeters
  )[0];

  return {
    source,
    fetchedAt,
    summary: {
      delayedAirports,
      lvpAirports,
      affectedTrains,
      delayedTrains: delayedTrainsList.length,
      avgTrainDelayMins,
      worstAirportCode: worstAirport.code,
    },
    airports,
    trains,
  };
}

export function filterTrains(
  trains: TrainAdvisory[],
  statusFilter: 'all' | TrainOpsStatus,
  searchQuery: string
): TrainAdvisory[] {
  const query = searchQuery.trim().toLowerCase();
  return trains.filter((train) => {
    const matchesStatus = statusFilter === 'all' || train.status === statusFilter;
    if (!matchesStatus) return false;
    if (!query) return true;
    return (
      train.number.toLowerCase().includes(query) ||
      train.name.toLowerCase().includes(query) ||
      train.route.toLowerCase().includes(query) ||
      train.affectedHub.toLowerCase().includes(query) ||
      train.affectedHubName.toLowerCase().includes(query) ||
      train.division.toLowerCase().includes(query)
    );
  });
}

export function formatVisibility(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(meters % 1000 === 0 ? 0 : 1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatDelay(minutes: number): string {
  if (minutes <= 0) return 'On time';
  if (minutes < 60) return `+${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `+${hours}h` : `+${hours}h ${rem}m`;
}

/**
 * Deterministic seasonal winter baseline used only if upstream Open-Meteo telemetry
 * cannot be reached.
 */
export function getBaselineObservations(): {
  airports: Record<AirportCode, WeatherObservation>;
  hubs: Record<RailHubDefinition['code'], WeatherObservation>;
} {
  return {
    airports: {
      DEL: { visibilityMeters: 150, temperatureC: 8.5, humidityPct: 95, windSpeedKmh: 4.2, weatherCode: 45 },
      CCU: { visibilityMeters: 600, temperatureC: 15.2, humidityPct: 86, windSpeedKmh: 6.8, weatherCode: 45 },
      BLR: { visibilityMeters: 1200, temperatureC: 17.8, humidityPct: 79, windSpeedKmh: 9.4, weatherCode: 2 },
      BOM: { visibilityMeters: 2800, temperatureC: 23.5, humidityPct: 68, windSpeedKmh: 12.1, weatherCode: 1 },
    },
    hubs: {
      NDLS: { visibilityMeters: 140, temperatureC: 8.2, humidityPct: 96, windSpeedKmh: 3.8, weatherCode: 45 },
      CNB: { visibilityMeters: 90, temperatureC: 7.4, humidityPct: 97, windSpeedKmh: 3.1, weatherCode: 48 },
      LKO: { visibilityMeters: 220, temperatureC: 9.0, humidityPct: 94, windSpeedKmh: 4.5, weatherCode: 45 },
      PRYJ: { visibilityMeters: 420, temperatureC: 10.6, humidityPct: 90, windSpeedKmh: 5.2, weatherCode: 45 },
      UMB: { visibilityMeters: 310, temperatureC: 7.8, humidityPct: 93, windSpeedKmh: 4.0, weatherCode: 45 },
      ASR: { visibilityMeters: 680, temperatureC: 6.9, humidityPct: 89, windSpeedKmh: 5.5, weatherCode: 3 },
    },
  };
}

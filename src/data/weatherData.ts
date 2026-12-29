export interface WeatherLocation {
  id: string;
  name: string;
  region: string;
  country: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  visibility: number; // in meters
  pressure: number;
  uvIndex: number;
  condition: 'Dense Fog' | 'Moderate Fog' | 'Heavy Snow' | 'Light Flurries' | 'Freezing Drizzle' | 'Clear Frost';
  conditionSummary: string;
  fogRisk: 'Extreme' | 'High' | 'Moderate' | 'Low';
  measuredVsEstimated: {
    visibilitySource: 'Measured (Ceilometer & Visibility Sensor)' | 'Estimated (Satellite Radiometry)';
    temperatureSource: 'Measured (AWS Meteorological Station)' | 'Estimated (ERA5 Reanalysis)';
  };
  lastUpdated: string;
  hourlyTrends: { time: string; temp: number; visibility: number; humidity: number; wind: number }[];
  travelWindows: {
    window: string;
    time: string;
    safetyScore: number; // 0-100
    riskLevel: 'Optimal' | 'Caution' | 'High Risk';
    recommendation: string;
    uncertainty: string;
  }[];
}

export const LOCATIONS: WeatherLocation[] = [
  {
    id: 'kota',
    name: 'Kota',
    region: 'Rajasthan',
    country: 'India',
    temp: 14.5,
    feelsLike: 13.2,
    humidity: 82,
    windSpeed: 5.4,
    windDirection: 'NE',
    visibility: 300,
    pressure: 1019,
    uvIndex: 2,
    condition: 'Moderate Fog',
    conditionSummary: 'Early morning winter fog over Chambal river basin. Proceed with fog lights.',
    fogRisk: 'Moderate',
    measuredVsEstimated: {
      visibilitySource: 'Measured (Ceilometer & Visibility Sensor)',
      temperatureSource: 'Measured (AWS Meteorological Station)'
    },
    lastUpdated: 'Just now (Open-Meteo & IMD Live)',
    hourlyTrends: [
      { time: '02:00', temp: 15.1, visibility: 400, humidity: 80, wind: 4.5 },
      { time: '04:00', temp: 14.8, visibility: 300, humidity: 82, wind: 5.0 },
      { time: '06:00', temp: 14.2, visibility: 200, humidity: 86, wind: 5.4 },
      { time: '08:00', temp: 14.5, visibility: 300, humidity: 82, wind: 5.4 },
      { time: '10:00', temp: 18.0, visibility: 800, humidity: 70, wind: 6.2 },
      { time: '12:00', temp: 22.5, visibility: 1500, humidity: 55, wind: 7.0 },
      { time: '14:00', temp: 24.0, visibility: 2000, humidity: 48, wind: 7.5 },
      { time: '16:00', temp: 21.0, visibility: 1500, humidity: 60, wind: 6.0 },
      { time: '18:00', temp: 17.5, visibility: 600, humidity: 75, wind: 5.0 },
      { time: '20:00', temp: 15.5, visibility: 400, humidity: 80, wind: 4.8 }
    ],
    travelWindows: [
      {
        window: 'Morning Transit (06:00 - 09:00)',
        time: '06:00 - 09:00',
        safetyScore: 65,
        riskLevel: 'Caution',
        recommendation: 'Chambal river basin mist lowering visibility to 300m. Maintain safe distance.',
        uncertainty: 'Moderate confidence. Mist clearing by 10:30 AM.'
      },
      {
        window: 'Afternoon Peak (12:00 - 16:00)',
        time: '12:00 - 16:00',
        safetyScore: 92,
        riskLevel: 'Optimal',
        recommendation: 'Clear winter sun with excellent visibility. Optimal for highway travel.',
        uncertainty: 'High confidence.'
      }
    ]
  },
  {
    id: 'delhi-ncr',
    name: 'Delhi / NCR',
    region: 'Northern Plains',
    country: 'India',
    temp: 8.5,
    feelsLike: 6.2,
    humidity: 94,
    windSpeed: 4.2,
    windDirection: 'NW',
    visibility: 50,
    pressure: 1018,
    uvIndex: 1,
    condition: 'Dense Fog',
    conditionSummary: 'Severe radiation fog blanketing the IGIA corridor and outer ring roads. AQI very poor.',
    fogRisk: 'Extreme',
    measuredVsEstimated: {
      visibilitySource: 'Measured (Ceilometer & Visibility Sensor)',
      temperatureSource: 'Measured (AWS Meteorological Station)'
    },
    lastUpdated: 'Just now (Synced with IMD AWS)',
    hourlyTrends: [
      { time: '02:00', temp: 9.1, visibility: 80, humidity: 92, wind: 3.5 },
      { time: '04:00', temp: 8.2, visibility: 40, humidity: 95, wind: 4.0 },
      { time: '06:00', temp: 7.8, visibility: 30, humidity: 98, wind: 4.2 },
      { time: '08:00', temp: 8.5, visibility: 50, humidity: 94, wind: 4.2 },
      { time: '10:00', temp: 11.0, visibility: 200, humidity: 85, wind: 5.5 },
      { time: '12:00', temp: 15.2, visibility: 800, humidity: 70, wind: 6.8 },
      { time: '14:00', temp: 17.5, visibility: 1200, humidity: 62, wind: 7.0 },
      { time: '16:00', temp: 14.0, visibility: 900, humidity: 75, wind: 5.0 },
      { time: '18:00', temp: 10.5, visibility: 300, humidity: 88, wind: 4.0 },
      { time: '20:00', temp: 9.0, visibility: 120, humidity: 92, wind: 3.8 }
    ],
    travelWindows: [
      {
        window: 'Early Morning (05:00 - 08:30)',
        time: '05:00 - 08:30',
        safetyScore: 22,
        riskLevel: 'High Risk',
        recommendation: 'Avoid non-essential highway travel. Zero to 50m visibility on expressways.',
        uncertainty: 'High risk of sudden micro-patches of dense fog persist until 10:00 AM.'
      },
      {
        window: 'Midday Peak (12:00 - 15:30)',
        time: '12:00 - 15:30',
        safetyScore: 84,
        riskLevel: 'Optimal',
        recommendation: 'Best window for interstate cargo and transit. Visibility expected above 1km.',
        uncertainty: 'Low atmospheric inversion. Moderate confidence.'
      },
      {
        window: 'Evening Drop (19:00 - 23:00)',
        time: '19:00 - 23:00',
        safetyScore: 45,
        riskLevel: 'Caution',
        recommendation: 'Fog rolling back rapidly from Yamuna basin. Use fog lights and maintain 50m spacing.',
        uncertainty: 'Wind speed drop may cause sudden clampdown in visibility.'
      }
    ]
  },
  {
    id: 'srinagar',
    name: 'Srinagar',
    region: 'Kashmir Valley',
    country: 'India',
    temp: -2.1,
    feelsLike: -5.5,
    humidity: 88,
    windSpeed: 6.0,
    windDirection: 'NNE',
    visibility: 180,
    pressure: 1024,
    uvIndex: 2,
    condition: 'Heavy Snow',
    conditionSummary: 'Continuous sub-zero snowfall. Black ice forming on Dal Lake periphery roads.',
    fogRisk: 'Moderate',
    measuredVsEstimated: {
      visibilitySource: 'Measured (Ceilometer & Visibility Sensor)',
      temperatureSource: 'Measured (AWS Meteorological Station)'
    },
    lastUpdated: '5 mins ago',
    hourlyTrends: [
      { time: '02:00', temp: -3.0, visibility: 120, humidity: 90, wind: 5.0 },
      { time: '04:00', temp: -2.8, visibility: 150, humidity: 89, wind: 5.5 },
      { time: '06:00', temp: -2.5, visibility: 180, humidity: 88, wind: 6.0 },
      { time: '08:00', temp: -2.1, visibility: 180, humidity: 88, wind: 6.0 },
      { time: '10:00', temp: -0.5, visibility: 350, humidity: 82, wind: 7.2 },
      { time: '12:00', temp: 0.8, visibility: 500, humidity: 76, wind: 8.0 },
      { time: '14:00', temp: 1.2, visibility: 600, humidity: 74, wind: 7.5 },
      { time: '16:00', temp: -0.2, visibility: 400, humidity: 80, wind: 6.5 },
      { time: '18:00', temp: -1.8, visibility: 250, humidity: 86, wind: 5.8 },
      { time: '20:00', temp: -2.5, visibility: 180, humidity: 89, wind: 5.2 }
    ],
    travelWindows: [
      {
        window: 'Morning Clearance (09:00 - 11:00)',
        time: '09:00 - 11:00',
        safetyScore: 68,
        riskLevel: 'Caution',
        recommendation: 'Snow clearance squads active on National Highway 44. Proceed with snow chains.',
        uncertainty: 'Unpredictable avalanche risk on high altitude passes.'
      },
      {
        window: 'Afternoon Sun (13:00 - 15:30)',
        time: '13:00 - 15:30',
        safetyScore: 82,
        riskLevel: 'Optimal',
        recommendation: 'Safest time for local transit. Slush melting before night freeze.',
        uncertainty: 'Moderate risk of refreezing after 16:30.'
      }
    ]
  },
  {
    id: 'shimla',
    name: 'Shimla',
    region: 'Himachal Pradesh',
    country: 'India',
    temp: 1.2,
    feelsLike: -2.0,
    humidity: 82,
    windSpeed: 8.5,
    windDirection: 'W',
    visibility: 220,
    pressure: 1012,
    uvIndex: 3,
    condition: 'Light Flurries',
    conditionSummary: 'Intermittent flurries with gusty mountain winds. Roads slippery around Cart Road.',
    fogRisk: 'High',
    measuredVsEstimated: {
      visibilitySource: 'Measured (Ceilometer & Visibility Sensor)',
      temperatureSource: 'Measured (AWS Meteorological Station)'
    },
    lastUpdated: '2 mins ago',
    hourlyTrends: [
      { time: '02:00', temp: 0.2, visibility: 150, humidity: 85, wind: 7.0 },
      { time: '04:00', temp: 0.5, visibility: 200, humidity: 84, wind: 8.0 },
      { time: '06:00', temp: 0.9, visibility: 220, humidity: 83, wind: 8.5 },
      { time: '08:00', temp: 1.2, visibility: 220, humidity: 82, wind: 8.5 },
      { time: '10:00', temp: 2.8, visibility: 400, humidity: 75, wind: 9.0 },
      { time: '12:00', temp: 4.5, visibility: 700, humidity: 68, wind: 10.2 },
      { time: '14:00', temp: 5.1, visibility: 900, humidity: 65, wind: 9.8 },
      { time: '16:00', temp: 3.2, visibility: 500, humidity: 74, wind: 8.5 },
      { time: '18:00', temp: 1.8, visibility: 300, humidity: 80, wind: 7.5 },
      { time: '20:00', temp: 0.8, visibility: 200, humidity: 84, wind: 7.0 }
    ],
    travelWindows: [
      {
        window: 'Late Morning (10:30 - 13:30)',
        time: '10:30 - 13:30',
        safetyScore: 78,
        riskLevel: 'Optimal',
        recommendation: 'Clear skies between flurries. Good visibility for vehicular movement.',
        uncertainty: 'Wind gusts up to 25km/h on ridge edges.'
      },
      {
        window: 'Night Descent (18:00 - 21:00)',
        time: '18:00 - 21:00',
        safetyScore: 35,
        riskLevel: 'High Risk',
        recommendation: 'Black ice risk on shaded curves. Avoid driving unless equipped with 4x4.',
        uncertainty: 'Temperature dropping below freezing rapidly.'
      }
    ]
  },
  {
    id: 'zurich',
    name: 'Zurich',
    region: 'Swiss Plateau',
    country: 'Switzerland',
    temp: -4.5,
    feelsLike: -8.2,
    humidity: 90,
    windSpeed: 3.1,
    windDirection: 'E',
    visibility: 90,
    pressure: 1030,
    uvIndex: 1,
    condition: 'Dense Fog',
    conditionSummary: 'Bise wind inversion trapping dense ground fog across Lake Zurich and Limmat valley.',
    fogRisk: 'Extreme',
    measuredVsEstimated: {
      visibilitySource: 'Measured (Ceilometer & Visibility Sensor)',
      temperatureSource: 'Measured (AWS Meteorological Station)'
    },
    lastUpdated: 'Just now',
    hourlyTrends: [
      { time: '02:00', temp: -5.1, visibility: 70, humidity: 92, wind: 2.8 },
      { time: '04:00', temp: -4.8, visibility: 80, humidity: 91, wind: 3.0 },
      { time: '06:00', temp: -4.5, visibility: 90, humidity: 90, wind: 3.1 },
      { time: '08:00', temp: -4.2, visibility: 110, humidity: 89, wind: 3.5 },
      { time: '10:00', temp: -2.0, visibility: 300, humidity: 82, wind: 4.0 },
      { time: '12:00', temp: 0.5, visibility: 800, humidity: 70, wind: 4.5 },
      { time: '14:00', temp: 1.2, visibility: 1100, humidity: 65, wind: 4.2 },
      { time: '16:00', temp: -1.0, visibility: 400, humidity: 80, wind: 3.5 },
      { time: '18:00', temp: -3.2, visibility: 150, humidity: 88, wind: 3.0 },
      { time: '20:00', temp: -4.0, visibility: 100, humidity: 90, wind: 2.9 }
    ],
    travelWindows: [
      {
        window: 'Midday Sun (12:00 - 15:00)',
        time: '12:00 - 15:00',
        safetyScore: 90,
        riskLevel: 'Optimal',
        recommendation: 'Fog lifting in city center. Tram and rail networks operating normally.',
        uncertainty: 'High alpine fog may persist in valley pockets.'
      }
    ]
  },
  {
    id: 'new-york',
    name: 'New York (Central Park)',
    region: 'Northeast',
    country: 'United States',
    temp: -1.0,
    feelsLike: -6.5,
    humidity: 75,
    windSpeed: 14.2,
    windDirection: 'NW',
    visibility: 1000,
    pressure: 1022,
    uvIndex: 2,
    condition: 'Clear Frost',
    conditionSummary: 'Crisp arctic air mass with brisk northwesterly winds. Ice patches on pedestrian bridges.',
    fogRisk: 'Low',
    measuredVsEstimated: {
      visibilitySource: 'Measured (Ceilometer & Visibility Sensor)',
      temperatureSource: 'Measured (AWS Meteorological Station)'
    },
    lastUpdated: '1 min ago',
    hourlyTrends: [
      { time: '02:00', temp: -2.5, visibility: 1000, humidity: 78, wind: 15.0 },
      { time: '04:00', temp: -2.0, visibility: 1000, humidity: 77, wind: 14.8 },
      { time: '06:00', temp: -1.5, visibility: 1000, humidity: 76, wind: 14.5 },
      { time: '08:00', temp: -1.0, visibility: 1000, humidity: 75, wind: 14.2 },
      { time: '10:00', temp: 0.5, visibility: 1000, humidity: 68, wind: 13.0 },
      { time: '12:00', temp: 2.0, visibility: 1000, humidity: 60, wind: 12.0 },
      { time: '14:00', temp: 2.5, visibility: 1000, humidity: 58, wind: 12.5 },
      { time: '16:00', temp: 1.0, visibility: 1000, humidity: 65, wind: 13.5 },
      { time: '18:00', temp: -0.5, visibility: 1000, humidity: 72, wind: 14.0 },
      { time: '20:00', temp: -1.2, visibility: 1000, humidity: 75, wind: 14.2 }
    ],
    travelWindows: [
      {
        window: 'All Day Transit',
        time: '07:00 - 19:00',
        safetyScore: 92,
        riskLevel: 'Optimal',
        recommendation: 'Excellent visibility and dry roads. Dress warmly for wind chill.',
        uncertainty: 'Gusty winds up to 35km/h.'
      }
    ]
  }
];

export const EMERGENCY_GUIDES = [
  {
    category: 'Severe Fog Driving Protocol',
    icon: 'CloudFog',
    items: [
      'Reduce speed immediately and increase following distance to at least 5 seconds.',
      'Turn on low-beam headlights and front/rear fog lamps. NEVER use high beams as they reflect off moisture droplets.',
      'Use road edge lines (pavement markings) as a guide rather than vehicles ahead.',
      'If visibility drops below 20m, safely pull off the highway completely, turn on hazard lights, and turn off headlights so other drivers do not follow your tail-lights into you.'
    ]
  },
  {
    category: 'Black Ice & Frost Survival',
    icon: 'Snowflake',
    items: [
      'Treat shaded areas, bridges, overpasses, and over-water viaducts as icy even when dry.',
      'Avoid sudden braking, abrupt steering, or rapid acceleration. Brake gently in a straight line.',
      'If your car begins to skid on ice, steer smoothly into the direction of the skid and do not slam brakes.',
      'Keep emergency winter kit in trunk: sand/kitty litter, ice scraper, woolen blankets, flashlight, and power bank.'
    ]
  },
  {
    category: 'Hypothermia & Frostbite First Aid',
    icon: 'ShieldAlert',
    items: [
      'Recognize signs of hypothermia: uncontrollable shivering, confusion, slurred speech, and extreme fatigue.',
      'Move the person to a warm, dry shelter immediately. Remove wet clothing and replace with dry layers.',
      'Warm the center of the body first (chest, neck, head) using blankets or skin-to-skin contact.',
      'Provide warm, non-alcoholic, non-caffeinated sweet beverages if conscious. Never rub frostbitten skin.'
    ]
  },
  {
    category: 'Emergency Helpline Directory',
    icon: 'PhoneCall',
    contacts: [
      { name: 'National Winter Emergency / Disaster Helpline', number: '112 / 1070', region: 'Pan-National' },
      { name: 'National Highway Traffic & Fog Control', number: '1033', region: 'Expressways' },
      { name: 'Mountain Rescue & Avalanche Control', number: '1962 / 0194-2452', region: 'Himalayan / Alpine' },
      { name: 'Ambulance & Medical Emergency', number: '102 / 108', region: 'Emergency Health' }
    ]
  }
];

export const DEFAULT_ALERTS_CONFIG = {
  pushEnabled: true,
  fogThreshold: 100, // meters
  tempThreshold: 0, // Celsius
  locationId: 'delhi-ncr',
  soundAlerts: true
};

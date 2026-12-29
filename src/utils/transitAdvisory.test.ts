import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAJOR_AIRPORTS,
  NORTHERN_RAILWAY_TRAINS,
  buildTransitAdvisoryPayload,
  evaluateAirportAdvisory,
  evaluateTrainAdvisory,
  filterTrains,
  formatDelay,
  formatVisibility,
  getBaselineObservations,
  getEffectiveVisibility,
} from './transitAdvisory';

test('getEffectiveVisibility caps optimistic visibility during fog weather codes', () => {
  assert.equal(
    getEffectiveVisibility({
      visibilityMeters: 4000,
      temperatureC: 8,
      humidityPct: 92,
      windSpeedKmh: 4,
      weatherCode: 45,
    }),
    350
  );
  assert.equal(
    getEffectiveVisibility({
      visibilityMeters: 4000,
      temperatureC: 5,
      humidityPct: 98,
      windSpeedKmh: 2,
      weatherCode: 48,
    }),
    120
  );
  assert.equal(
    getEffectiveVisibility({
      visibilityMeters: 2500,
      temperatureC: 24,
      humidityPct: 55,
      windSpeedKmh: 12,
      weatherCode: 1,
    }),
    2500
  );
});

test('evaluateAirportAdvisory maps DEL fog and BOM clear conditions accurately', () => {
  const del = MAJOR_AIRPORTS.find((a) => a.code === 'DEL')!;
  const bom = MAJOR_AIRPORTS.find((a) => a.code === 'BOM')!;

  const delDense = evaluateAirportAdvisory(del, {
    visibilityMeters: 120,
    temperatureC: 7.5,
    humidityPct: 97,
    windSpeedKmh: 3.2,
    weatherCode: 45,
  });
  assert.equal(delDense.ilsCategory, 'CAT-III B');
  assert.equal(delDense.status, 'Major Delay');
  assert.equal(delDense.lvpActive, true);
  assert.ok(delDense.avgDelayMins >= 40);

  const bomDense = evaluateAirportAdvisory(bom, {
    visibilityMeters: 120,
    temperatureC: 20,
    humidityPct: 90,
    windSpeedKmh: 5,
    weatherCode: 45,
  });
  // BOM has CAT-I capability so same visibility incurs steeper delay estimate
  assert.ok(bomDense.avgDelayMins > delDense.avgDelayMins);

  const bomClear = evaluateAirportAdvisory(bom, {
    visibilityMeters: 5000,
    temperatureC: 25.1,
    humidityPct: 62,
    windSpeedKmh: 13.5,
    weatherCode: 0,
  });
  assert.equal(bomClear.status, 'Normal');
  assert.equal(bomClear.lvpActive, false);
  assert.equal(bomClear.avgDelayMins, 0);
});

test('evaluateTrainAdvisory identifies worst hub visibility along corridor', () => {
  const baseline = getBaselineObservations();
  const rajdhani = NORTHERN_RAILWAY_TRAINS.find((t) => t.number === '12301')!;
  const advisory = evaluateTrainAdvisory(rajdhani, baseline.hubs);

  assert.equal(advisory.affectedHub, 'CNB');
  assert.equal(advisory.lowestVisibilityMeters, 90);
  assert.equal(advisory.status, 'Delayed');
  assert.equal(advisory.speedCapKmh, 45);
  assert.equal(advisory.fogDeviceActive, true);
  assert.ok(advisory.delayMins >= 115);
});

test('buildTransitAdvisoryPayload computes summary metrics across all 4 airports and trains', () => {
  const baseline = getBaselineObservations();
  const payload = buildTransitAdvisoryPayload(
    baseline.airports,
    baseline.hubs,
    'baseline-protocol',
    '2026-12-18T10:00:00.000Z'
  );

  assert.deepEqual(
    payload.airports.map((a) => a.code),
    ['DEL', 'CCU', 'BLR', 'BOM']
  );
  assert.equal(payload.summary.worstAirportCode, 'DEL');
  assert.equal(payload.summary.lvpAirports, 2);
  assert.equal(payload.summary.delayedTrains, 10);
  assert.equal(payload.summary.affectedTrains, 10);
  assert.equal(payload.trains[0].delayMins >= payload.trains[payload.trains.length - 1].delayMins, true);
});

test('filterTrains supports status filter and search across train number, name, and hub', () => {
  const baseline = getBaselineObservations();
  const mixedHubs = {
    ...baseline.hubs,
    NDLS: { visibilityMeters: 1600, temperatureC: 15, humidityPct: 62, windSpeedKmh: 9, weatherCode: 1 },
    UMB: { visibilityMeters: 750, temperatureC: 11, humidityPct: 84, windSpeedKmh: 6, weatherCode: 3 },
  };
  const payload = buildTransitAdvisoryPayload(baseline.airports, mixedHubs, 'baseline-protocol');

  assert.equal(filterTrains(payload.trains, 'all', '22436').length, 1);
  assert.equal(filterTrains(payload.trains, 'all', 'vande bharat').length, 1);
  // 12011 (UMB 750m) and 12497 (ASR 680m) are Speed Restricted; 12951 (NDLS 1600m) is On Time
  assert.equal(filterTrains(payload.trains, 'Speed Restricted', '').length, 2);
  assert.equal(filterTrains(payload.trains, 'On Time', '').length, 1);
  assert.equal(filterTrains(payload.trains, 'all', 'nonexistent-train').length, 0);
});

test('format helpers output clean tabular-friendly labels', () => {
  assert.equal(formatVisibility(450), '450 m');
  assert.equal(formatVisibility(1000), '1 km');
  assert.equal(formatVisibility(2400), '2.4 km');
  assert.equal(formatDelay(0), 'On time');
  assert.equal(formatDelay(35), '+35m');
  assert.equal(formatDelay(60), '+1h');
  assert.equal(formatDelay(95), '+1h 35m');
});

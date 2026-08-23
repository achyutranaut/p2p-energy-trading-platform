/**
 * IoT Smart Meter Simulator
 * Generates realistic solar panel generation and household consumption telemetry.
 */

function getSolarGeneration(hour) {
  // Solar output follows a diurnal bell curve between 6:00 and 18:00 peaking at 13:00 (5.5 kW peak)
  if (hour < 6 || hour > 18) return 0;
  const peak = 5.5; // kW
  const solarAngle = Math.sin(((hour - 6) / 12) * Math.PI);
  const variance = 0.95 + Math.random() * 0.1; // +/- 5% cloud/weather variance
  return +(peak * solarAngle * variance).toFixed(2);
}

function getHouseholdConsumption(hour) {
  // Base baseline load: 0.8 kW, morning peak (7-9): 2.5 kW, evening peak (18-22): 3.8 kW
  let base = 0.8;
  if (hour >= 7 && hour <= 9) base = 2.4;
  else if (hour >= 18 && hour <= 22) base = 3.6;
  const variance = 0.9 + Math.random() * 0.2;
  return +(base * variance).toFixed(2);
}

function getTelemetry(hour = new Date().getHours()) {
  const generation = getSolarGeneration(hour);
  const consumption = getHouseholdConsumption(hour);
  const netSurplus = +(generation - consumption).toFixed(2);

  return {
    timestamp: new Date().toISOString(),
    hour,
    generationKWh: generation,
    consumptionKWh: consumption,
    netSurplusKWh: netSurplus,
    gridStatus: netSurplus > 0 ? 'EXPORTING_TO_GRID' : 'IMPORTING_FROM_GRID',
    voltage: +(230 + (Math.random() * 4 - 2)).toFixed(1),
    frequencyHz: 50.0,
  };
}

module.exports = { getTelemetry, getSolarGeneration, getHouseholdConsumption };

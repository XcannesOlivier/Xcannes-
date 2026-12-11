import { NETWORK_REFERENCE_WIDTH } from './config.mjs';

// Dimensions en pixels CSS, pour une carte à la largeur de référence.
export const TRANSACTION_STYLE = {
  referenceWidth: NETWORK_REFERENCE_WIDTH,
  coreDiameter: 2.5,
  haloDiameter: 10,
  trailThickness: 1.2,
  coreColor: '#E5FFF3',
  trailColor: '#34D399',
  haloColor: '#10B981',
};

export const TRANSACTION_TIMING = {
  minimumSeconds: 3,
  maximumSeconds: 8,
  referencePixelsPerSecond: 36,
  originCooldownMs: 1450,
  departureGapMs: [380, 720],
  idleGapMs: [1000, 1800],
  fadeMs: 620,
};

export const PREMIUM_DEPARTURE = {
  preparationMs: 400,
  recoveryMs: 900,
  haloOpacityIncrease: 0.4,
  haloExpansion: 0.3,
  coreOpacityIncrease: 0.16,
  coreExpansion: 0.1,
  emissionOpacity: 0.22,
  intensityByLevel: { 1: 1, 2: 0.75, 3: 0.55, 4: 0.35 },
};

export const PREMIUM_ARRIVAL = {
  riseMs: 280,
  recoveryMs: 900,
  haloOpacityIncrease: 0.26,
  haloExpansion: 0.2,
  coreOpacityIncrease: 0.1,
  coreExpansion: 0.07,
  intensityByLevel: PREMIUM_DEPARTURE.intensityByLevel,
};

export const PREMIUM_ROUTE_ILLUMINATION = {
  opacityIncrease: 0.35,
  thicknessIncrease: 0.15,
  fadeMs: 700,
  maximumLength: 25,
  color: '#10B981',
  intensityByLevel: { 1: 1, 2: 0.75, 3: 0.5 },
  oppositeDirectionWeight: 0.65,
};

export const TRANSACTION_PROFILES = {
  a: {
    label: 'A · Discrète',
    minimum: 2,
    maximum: 3,
    replacementLeadMs: 500,
    extraChance: 0.16,
    haloOpacity: 0.2,
    trailOpacity: 0.47,
    trailLength: [8, 10],
  },
  b: {
    label: 'B · Premium',
    minimum: 3,
    maximum: 5,
    replacementLeadMs: 360,
    extraChance: 0.08,
    haloOpacity: 0.3,
    trailOpacity: 0.62,
    trailLength: [9, 13],
  },
  c: {
    label: 'C · Dynamique',
    minimum: 5,
    maximum: 7,
    replacementLeadMs: 850,
    extraChance: 0.45,
    haloOpacity: 0.35,
    trailOpacity: 0.75,
    trailLength: [12, 15],
  },
};

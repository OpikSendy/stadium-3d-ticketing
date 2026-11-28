"use client";

export type GateId =
  | "P1_SOUTH_IN"
  | "P1_SOUTH_OUT"
  | "P1_NORTH_IN"
  | "P1_NORTH_OUT"
  | "P2_MOTO_IN"
  | "P2_MOTO_OUT"
  | "BUS_IN"
  | "BUS_OUT";

interface GateRuntimeState {
  openUntil: number;
  currentAngle: number;
}

const GATE_STATES: Record<GateId, GateRuntimeState> = {
  P1_SOUTH_IN: { openUntil: -1, currentAngle: 0 },
  P1_SOUTH_OUT: { openUntil: -1, currentAngle: 0 },
  P1_NORTH_IN: { openUntil: -1, currentAngle: 0 },
  P1_NORTH_OUT: { openUntil: -1, currentAngle: 0 },
  P2_MOTO_IN: { openUntil: -1, currentAngle: 0 },
  P2_MOTO_OUT: { openUntil: -1, currentAngle: 0 },
  BUS_IN: { openUntil: -1, currentAngle: 0 },
  BUS_OUT: { openUntil: -1, currentAngle: 0 },
};

/**
 * Meminta palang tertentu tetap terbuka selama `holdSec` detik ke depan
 * berdasarkan `elapsedTime` dari Three.js clock.
 */
export function requestGateOpen(gateId: GateId, elapsedTime: number, holdSec = 0.8): void {
  const nextUntil = elapsedTime + holdSec;
  if (nextUntil > GATE_STATES[gateId].openUntil) {
    GATE_STATES[gateId].openUntil = nextUntil;
  }
}

export function isGateOpenRequested(gateId: GateId, elapsedTime: number): boolean {
  return elapsedTime < GATE_STATES[gateId].openUntil;
}

export function resetAllGates(): void {
  (Object.keys(GATE_STATES) as GateId[]).forEach((id) => {
    GATE_STATES[id].openUntil = -1;
  });
}

export function getGateState(gateId: GateId): GateRuntimeState {
  return GATE_STATES[gateId];
}

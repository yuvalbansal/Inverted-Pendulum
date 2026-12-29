import type {
    PendulumParameters,
    PendulumState
} from "../types/physics";

export const DEFAULT_PARAMETERS: PendulumParameters = {
    cartMass: 1,
    poleMass: 0.2,
    poleLength: 0.5,
    gravity: 9.81,
    cartDamping: 0.1,
    pivotDamping: 0.005
};

export const INITIAL_STATE: PendulumState = {
    position: 0,
    velocity: 0,
    angle: 5 * Math.PI / 180,
    angularVelocity: 0
};

export const SIMULATION_DT = 0.005;
export const TRACK_HALF_LENGTH = 1.8;
import { calculateAccelerations } from "./dynamics";
import type { PendulumParameters, PendulumState } from "../types/physics";

const params: PendulumParameters = {
    cartMass: 1,
    poleMass: 0.2,
    poleLength: 0.5,
    gravity: 9.81,
    cartDamping: 0.1,
    pivotDamping: 0.005
};

// Pendulum tilted by 5 degrees
const state: PendulumState = {
    position: 0,
    velocity: 0,
    angle: 5 * Math.PI / 180,
    angularVelocity: 0
};

const result = calculateAccelerations(state, params, 0);

console.log("Cart acceleration:", result.cartAcceleration);
console.log("Angular acceleration:", result.angularAcceleration);
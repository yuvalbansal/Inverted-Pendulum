import { calculateAccelerations } from "./dynamics";
import type {
    PendulumParameters,
    PendulumState
} from "../types/physics";

// Calculate the derivative of the current state
function getDerivative(
    state: PendulumState,
    params: PendulumParameters,
    force: number
): PendulumState {

    const acceleration = calculateAccelerations(
        state,
        params,
        force
    );

    return {
        position: state.velocity,
        velocity: acceleration.cartAcceleration,
        angle: state.angularVelocity,
        angularVelocity: acceleration.angularAcceleration
    };
}

// Multiply a state vector by a scalar
function scaleState(
    state: PendulumState,
    scalar: number
): PendulumState {

    return {
        position: state.position * scalar,
        velocity: state.velocity * scalar,
        angle: state.angle * scalar,
        angularVelocity: state.angularVelocity * scalar
    };
}

// Add two state vectors
function addStates(
    a: PendulumState,
    b: PendulumState
): PendulumState {

    return {
        position: a.position + b.position,
        velocity: a.velocity + b.velocity,
        angle: a.angle + b.angle,
        angularVelocity: a.angularVelocity + b.angularVelocity
    };
}

// Fourth-order Runge-Kutta integration
export function integrateRK4(
    state: PendulumState,
    params: PendulumParameters,
    force: number,
    dt: number
): PendulumState {

    // First evaluation
    const k1 = getDerivative(state, params, force);

    // Second evaluation
    const k2State = addStates(
        state,
        scaleState(k1, dt / 2)
    );

    const k2 = getDerivative(k2State, params, force);

    // Third evaluation
    const k3State = addStates(
        state,
        scaleState(k2, dt / 2)
    );

    const k3 = getDerivative(k3State, params, force);

    // Fourth evaluation
    const k4State = addStates(
        state,
        scaleState(k3, dt)
    );

    const k4 = getDerivative(k4State, params, force);

    // Weighted average of all four evaluations
    const weightedSum = addStates(
        addStates(k1, scaleState(k2, 2)),
        addStates(
            scaleState(k3, 2),
            k4
        )
    );

    return addStates(
        state,
        scaleState(weightedSum, dt / 6)
    );
}
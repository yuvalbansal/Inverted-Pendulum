import type {
    PendulumParameters,
    PendulumState,
    PendulumAcceleration
} from "../types/physics";

export function calculateAccelerations(
    state: PendulumState,
    params: PendulumParameters,
    force: number
): PendulumAcceleration {

    const {
        cartMass: M,
        poleMass: m,
        poleLength: L,
        gravity: g,
        cartDamping: b,
        pivotDamping: c
    } = params;

    // Distance from pivot to center of mass
    const l = L / 2;

    // Moment of inertia about the center of mass
    const I = (m * L * L) / 12;

    const theta = state.angle;
    const thetaDot = state.angularVelocity;
    const xDot = state.velocity;

    // Trigonometric terms
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    // Matrix coefficients
    const A = M + m;
    const B = m * l * cosTheta;
    const D = I + m * l * l;

    // Right-hand side
    const rhs1 =
        force - b * xDot +
        m * l * thetaDot * thetaDot * sinTheta;

    const rhs2 =
        m * g * l * sinTheta -
        c * thetaDot;

    // Solve the 2x2 linear system
    const determinant = A * D - B * B;

    const cartAcceleration =
        (rhs1 * D - B * rhs2) / determinant;

    const angularAcceleration =
        (A * rhs2 - B * rhs1) / determinant;

    return {
        cartAcceleration,
        angularAcceleration
    };
}
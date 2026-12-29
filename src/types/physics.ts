export interface InitialConditions {
    position: number;
    velocity: number;
    angle: number;
    angularVelocity: number;
}

export interface PendulumParameters {
    cartMass: number;
    poleMass: number;
    poleLength: number;
    gravity: number;
    cartDamping: number;
    pivotDamping: number;
}

export interface PendulumState {
    position: number;
    velocity: number;
    angle: number;
    angularVelocity: number;
}

export interface PendulumAcceleration {
    cartAcceleration: number;
    angularAcceleration: number;
}

export interface SimulationState {
    time: number;
    state: PendulumState;
}
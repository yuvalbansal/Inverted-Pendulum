import type {
    PendulumParameters,
    PendulumState
} from "../types/physics";

import { integrateRK4 } from "./integrator";
import { calculateAccelerations } from "./dynamics";

import {
    DEFAULT_PARAMETERS,
    INITIAL_STATE,
    SIMULATION_DT
} from "./config";

export class SimulationEngine {

    private state: PendulumState;
    private initialState: PendulumState;

    private parameters: PendulumParameters;

    private time = 0;
    private force = 0;

    private readonly dt = SIMULATION_DT;

    constructor(
        parameters: PendulumParameters = DEFAULT_PARAMETERS,
        initialState: PendulumState = INITIAL_STATE
    ) {
        this.parameters = { ...parameters };

        this.initialState = { ...initialState };
        this.state = { ...initialState };
    }

    getAccelerations() {
        return calculateAccelerations(
            this.state,
            this.parameters,
            this.force
        );
    }

    step(): void {

        const nextState = integrateRK4(
            this.state,
            this.parameters,
            this.force,
            this.dt
        );

        this.state = nextState;
        this.time += this.dt;
    }

    advance(steps: number): void {
        for (let i = 0; i < steps; i++) {
            this.step();
        }
    }

    setForce(force: number): void {
        this.force = force;
    }

    setParameters(parameters: PendulumParameters): void {
        this.parameters = { ...parameters };
    }

    setInitialState(state: PendulumState): void {
        this.initialState = { ...state };
        this.reset();
    }

    reset(): void {
        this.state = { ...this.initialState };
        this.time = 0;
        this.force = 0;
    }

    getState(): PendulumState {
        return { ...this.state };
    }

    getTime(): number {
        return this.time;
    }

    getForce(): number {
        return this.force;
    }

    getParameters(): PendulumParameters {
        return { ...this.parameters };
    }
}
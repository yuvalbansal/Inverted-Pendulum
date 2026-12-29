import { SimulationEngine } from "./SimulationEngine";
import {
    DEFAULT_PARAMETERS,
    TRACK_HALF_LENGTH
} from "./config";

const initialState = {
    position: 1.79,
    velocity: 5,
    angle: 0,
    angularVelocity: 0
};

const engine = new SimulationEngine(
    DEFAULT_PARAMETERS,
    initialState
);

console.log("Before:", engine.getState());

engine.advance(100);

console.log("After:", engine.getState());

console.log("Maximum allowed position:", TRACK_HALF_LENGTH);
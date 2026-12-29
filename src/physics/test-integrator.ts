import { integrateRK4 } from "./integrator";
import {
    DEFAULT_PARAMETERS,
    INITIAL_STATE,
    SIMULATION_DT
} from "./config";

let state = { ...INITIAL_STATE };

const simulationDuration = 2;
const totalSteps = Math.round(
    simulationDuration / SIMULATION_DT
);

console.log("Initial state:", state);

for (let i = 0; i < totalSteps; i++) {
    state = integrateRK4(
        state,
        DEFAULT_PARAMETERS,
        0,
        SIMULATION_DT
    );
}

console.log("Final state:", state);
console.log("Final angle (degrees):",
    state.angle * 180 / Math.PI
);
import { SimulationEngine } from "./SimulationEngine";

const engine = new SimulationEngine();

console.log("Initial state:", engine.getState());

// Apply a force
engine.setForce(2);

// Simulate one second
engine.advance(200);

console.log("After 1 second:");
console.log("Time:", engine.getTime());
console.log("State:", engine.getState());
console.log("Applied force:", engine.getForce());

// Reset
engine.reset();

console.log("After reset:");
console.log("Time:", engine.getTime());
console.log("State:", engine.getState());
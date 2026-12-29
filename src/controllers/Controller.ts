import type { SensorMeasurement } from "../types/sensors";

export interface Controller {
    update(
        measurement: SensorMeasurement,
        cartPosition?: number,
        cartVelocity?: number
    ): number;
    reset(): void;
}
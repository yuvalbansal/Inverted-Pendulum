import type {
    PendulumSensor,
    SensorMeasurement
} from "../types/sensors";

export class IdealSensor implements PendulumSensor {

    read(
        trueAngle: number,
        trueAngularVelocity: number,
        simulationTime: number
    ): SensorMeasurement {

        return {
            angle: trueAngle,
            angularVelocity: trueAngularVelocity,
            timestamp: simulationTime
        };
    }

    reset(): void {
        // No internal state to reset.
    }
}
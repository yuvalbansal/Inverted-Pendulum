
import type {
    PendulumSensor
} from "../types/sensors";

import type {
    EncoderNoiseConfig,
    SensorMeasurement
} from "../types/sensors";

import { gaussianNoise } from "./noise";

export class RotaryEncoder implements PendulumSensor {
    private readonly countsPerRevolution: number;
    private readonly samplingFrequency: number;
    private readonly noise: EncoderNoiseConfig;
    private readonly random: () => number;

    private lastSampleTime = -Infinity;
    private lastAngle = 0;

    private measurement: SensorMeasurement = {
        angle: 0,
        angularVelocity: 0,
        timestamp: 0
    };

    constructor(
        countsPerRevolution = 1024,
        samplingFrequency = 200,
        noise: EncoderNoiseConfig = {
            angleBias: 0,
            angleNoiseStdDev: 0
        },
        random: () => number = Math.random
    ) {
        this.countsPerRevolution = countsPerRevolution;
        this.samplingFrequency = samplingFrequency;
        this.noise = noise;
        this.random = random;
    }

    read(
        trueAngle: number,
        _trueAngularVelocity: number,
        simulationTime: number
    ): SensorMeasurement {
        const interval = 1 / this.samplingFrequency;

        if (
            simulationTime - this.lastSampleTime <
            interval - 1e-10
        ) {
            return { ...this.measurement };
        }

        // Add calibration error and measurement noise.
        const noisyAngle =
            trueAngle +
            this.noise.angleBias +
            gaussianNoise(
                this.noise.angleNoiseStdDev,
                this.random
            );

        // Convert angle to encoder counts.
        const counts = Math.round(
            noisyAngle *
            this.countsPerRevolution /
            (2 * Math.PI)
        );

        // Convert counts back to angular position.
        const measuredAngle =
            counts *
            (2 * Math.PI) /
            this.countsPerRevolution;

        // Estimate angular velocity from successive samples.
        let angularVelocity = 0;

        if (this.lastSampleTime >= 0) {
            const dt = simulationTime - this.lastSampleTime;

            angularVelocity =
                (measuredAngle - this.lastAngle) / dt;
        }

        this.measurement = {
            angle: measuredAngle,
            angularVelocity,
            timestamp: simulationTime
        };

        this.lastAngle = measuredAngle;
        this.lastSampleTime = simulationTime;

        return { ...this.measurement };
    }

    reset(): void {
        this.lastSampleTime = -Infinity;
        this.lastAngle = 0;

        this.measurement = {
            angle: 0,
            angularVelocity: 0,
            timestamp: 0
        };
    }
}

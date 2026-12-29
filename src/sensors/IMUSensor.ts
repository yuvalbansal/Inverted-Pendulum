
import type {
    IMURawMeasurement,
    IMUNoiseConfig
} from "../types/sensors";

import type {
    PendulumParameters,
    PendulumState
} from "../types/physics";

import { calculateAccelerations } from "../physics/dynamics";
import { gaussianNoise } from "./noise";

export class IMUSensor {
    private readonly samplingFrequency: number;
    private readonly sensorPosition: number;
    private readonly noise: IMUNoiseConfig;
    private readonly random: () => number;

    private lastSampleTime = -Infinity;

    private measurement: IMURawMeasurement = {
        accelerometerX: 0,
        accelerometerY: 0,
        gyroscopeZ: 0,
        timestamp: 0
    };

    constructor(
        samplingFrequency = 200,
        sensorPosition = 0,
        noise: IMUNoiseConfig = {
            gyroscopeBias: 0,
            gyroscopeNoiseStdDev: 0,
            accelerometerBiasX: 0,
            accelerometerBiasY: 0,
            accelerometerNoiseStdDev: 0
        },
        random: () => number = Math.random
    ) {
        this.samplingFrequency = samplingFrequency;
        this.sensorPosition = sensorPosition;
        this.noise = noise;
        this.random = random;
    }

    read(
        state: PendulumState,
        params: PendulumParameters,
        force: number,
        simulationTime: number
    ): IMURawMeasurement {
        const interval = 1 / this.samplingFrequency;

        if (
            simulationTime - this.lastSampleTime <
            interval - 1e-10
        ) {
            return { ...this.measurement };
        }

        const {
            angle,
            angularVelocity
        } = state;

        const {
            cartAcceleration,
            angularAcceleration
        } = calculateAccelerations(state, params, force);

        const r = this.sensorPosition;

        const sinTheta = Math.sin(angle);
        const cosTheta = Math.cos(angle);

        // Acceleration of the IMU in world coordinates.
        const ax =
            cartAcceleration +
            r * (
                cosTheta * angularAcceleration -
                sinTheta * angularVelocity ** 2
            );

        const ay =
            r * (
                sinTheta * angularAcceleration +
                cosTheta * angularVelocity ** 2
            );

        // Specific force (world frame, Y points downward).
        const fx = ax;
        const fy = ay - params.gravity;

        // Rotate into the sensor's local frame.
        const localX =
            cosTheta * fx + sinTheta * fy;

        const localY =
            -sinTheta * fx + cosTheta * fy;

        // Add sensor bias and random noise.
        this.measurement = {
            accelerometerX:
                localX +
                this.noise.accelerometerBiasX +
                gaussianNoise(
                    this.noise.accelerometerNoiseStdDev,
                    this.random
                ),

            accelerometerY:
                localY +
                this.noise.accelerometerBiasY +
                gaussianNoise(
                    this.noise.accelerometerNoiseStdDev,
                    this.random
                ),

            // Gyroscope Z has the opposite sign to simulator
            // angular velocity under our coordinate convention.
            gyroscopeZ:
                -angularVelocity +
                this.noise.gyroscopeBias +
                gaussianNoise(
                    this.noise.gyroscopeNoiseStdDev,
                    this.random
                ),

            timestamp: simulationTime
        };

        this.lastSampleTime = simulationTime;

        return { ...this.measurement };
    }

    reset(): void {
        this.lastSampleTime = -Infinity;

        this.measurement = {
            accelerometerX: 0,
            accelerometerY: 0,
            gyroscopeZ: 0,
            timestamp: 0
        };
    }
}


import { IdealSensor } from "../sensors/IdealSensor";
import { RotaryEncoder } from "../sensors/RotaryEncoder";
import { IMUSensor } from "../sensors/IMUSensor";
import { ComplementaryFilter } from "../sensors/ComplementaryFilter";

import type {
    EncoderNoiseConfig,
    IMUNoiseConfig
} from "../types/sensors";

import {
    DEFAULT_PARAMETERS,
    INITIAL_STATE,
    SIMULATION_DT
} from "./config";

import { integrateRK4 } from "./integrator";

// --------------------------------------------------
// Experiment configuration
// --------------------------------------------------

const EXPERIMENT_DURATION = 2;
const PRINT_INTERVAL = 0.2;

const STEPS = Math.round(
    EXPERIMENT_DURATION / SIMULATION_DT
);

const INITIAL_ANGLE_DEGREES =
    INITIAL_STATE.angle * 180 / Math.PI;

// --------------------------------------------------
// Sensor noise configurations
// --------------------------------------------------

const ZERO_ENCODER_NOISE: EncoderNoiseConfig = {
    angleBias: 0,
    angleNoiseStdDev: 0
};

const NOISY_ENCODER: EncoderNoiseConfig = {
    angleBias: 0,
    angleNoiseStdDev: 0.05 * Math.PI / 180
};

const BIASED_ENCODER: EncoderNoiseConfig = {
    angleBias: 0.2 * Math.PI / 180,
    angleNoiseStdDev: 0
};

const ZERO_IMU_NOISE: IMUNoiseConfig = {
    gyroscopeBias: 0,
    gyroscopeNoiseStdDev: 0,
    accelerometerBiasX: 0,
    accelerometerBiasY: 0,
    accelerometerNoiseStdDev: 0
};

const NOISY_IMU: IMUNoiseConfig = {
    gyroscopeBias: 0,
    gyroscopeNoiseStdDev: 0.005,
    accelerometerBiasX: 0,
    accelerometerBiasY: 0,
    accelerometerNoiseStdDev: 0.05
};

const BIASED_IMU: IMUNoiseConfig = {
    gyroscopeBias: 0.02,
    gyroscopeNoiseStdDev: 0,
    accelerometerBiasX: 0.03,
    accelerometerBiasY: -0.02,
    accelerometerNoiseStdDev: 0
};

// --------------------------------------------------
// Utility functions
// --------------------------------------------------

function toDegrees(radians: number): number {
    return radians * 180 / Math.PI;
}

function format(value: number, digits = 3): string {
    return value.toFixed(digits);
}

function angleError(
    estimatedAngle: number,
    trueAngle: number
): number {
    // Calculate the shortest angular difference,
    // accounting for 2π wrapping.
    return Math.atan2(
        Math.sin(estimatedAngle - trueAngle),
        Math.cos(estimatedAngle - trueAngle)
    );
}

interface ExperimentConfig {
    name: string;
    encoderNoise: EncoderNoiseConfig;
    imuNoise: IMUNoiseConfig;
}

// --------------------------------------------------
// Experiment runner
// --------------------------------------------------

function runExperiment(config: ExperimentConfig): void {
    console.log("\n========================================");
    console.log(`EXPERIMENT: ${config.name}`);
    console.log("========================================");

    const idealSensor = new IdealSensor();

    const encoder = new RotaryEncoder(
        1024,
        200,
        config.encoderNoise
    );

    const imu = new IMUSensor(
        200,
        DEFAULT_PARAMETERS.poleLength,
        config.imuNoise
    );

    const filter = new ComplementaryFilter(
        0.98,
        INITIAL_STATE.angle,
        DEFAULT_PARAMETERS.gravity
    );

    let state = { ...INITIAL_STATE };
    let time = 0;

    let encoderErrorSum = 0;
    let imuErrorSum = 0;

    let encoderSquaredErrorSum = 0;
    let imuSquaredErrorSum = 0;

    let encoderMaxError = 0;
    let imuMaxError = 0;

    let sampleCount = 0;

    const printEvery = Math.round(
        PRINT_INTERVAL / SIMULATION_DT
    );

    console.log(`Initial angle: ${format(INITIAL_ANGLE_DEGREES, 2)}°`);
    console.log(`Duration: ${EXPERIMENT_DURATION} seconds`);
    console.log(`Physics timestep: ${SIMULATION_DT} seconds`);

    for (let i = 0; i < STEPS; i++) {
        // Advance the physical simulation.
        state = integrateRK4(
            state,
            DEFAULT_PARAMETERS,
            0,
            SIMULATION_DT
        );

        time += SIMULATION_DT;

        // Read sensors.
        const ideal = idealSensor.read(
            state.angle,
            state.angularVelocity,
            time
        );

        const encoderReading = encoder.read(
            state.angle,
            state.angularVelocity,
            time
        );

        const rawIMU = imu.read(
            state,
            DEFAULT_PARAMETERS,
            0,
            time
        );

        const imuEstimate = filter.update(rawIMU);

        // Calculate errors using wrapped angular differences.
        const encoderError = angleError(
            encoderReading.angle,
            ideal.angle
        );

        const imuError = angleError(
            imuEstimate.angle,
            ideal.angle
        );

        // Accumulate metrics at the sensor's measurement rate.
        if (Math.abs(
            encoderReading.timestamp - time
        ) < SIMULATION_DT / 2) {
            encoderErrorSum += Math.abs(encoderError);
            encoderSquaredErrorSum += encoderError ** 2;

            encoderMaxError = Math.max(
                encoderMaxError,
                Math.abs(encoderError)
            );

            sampleCount++;
        }

        if (Math.abs(
            rawIMU.timestamp - time
        ) < SIMULATION_DT / 2) {
            imuErrorSum += Math.abs(imuError);
            imuSquaredErrorSum += imuError ** 2;

            imuMaxError = Math.max(
                imuMaxError,
                Math.abs(imuError)
            );
        }

        // Print readings at regular intervals.
        if (i % printEvery === 0) {
            const accelMagnitude = Math.hypot(
                rawIMU.accelerometerX,
                rawIMU.accelerometerY
            );

            const accelAngle = Math.atan2(
                -rawIMU.accelerometerX,
                -rawIMU.accelerometerY
            );

            console.log("\nTime:", format(time, 2), "s");

            console.log({
                trueAngle: format(toDegrees(ideal.angle), 2),
                encoderAngle: format(
                    toDegrees(encoderReading.angle),
                    2
                ),
                encoderVelocity: format(
                    encoderReading.angularVelocity
                ),
                encoderError: format(
                    toDegrees(encoderError),
                    3
                ),
                gyroZ: format(rawIMU.gyroscopeZ),
                accelX: format(rawIMU.accelerometerX),
                accelY: format(rawIMU.accelerometerY),
                accelMagnitude: format(accelMagnitude),
                accelAngle: format(toDegrees(accelAngle), 2),
                imuEstimate: format(
                    toDegrees(imuEstimate.angle),
                    2
                ),
                imuVelocity: format(
                    imuEstimate.angularVelocity
                ),
                imuError: format(
                    toDegrees(imuError),
                    3
                )
            });
        }
    }

    // --------------------------------------------------
    // Final metrics
    // --------------------------------------------------

    console.log("\n---------- FINAL METRICS ----------");

    const encoderMAE =
        encoderErrorSum / sampleCount;

    const encoderRMSE = Math.sqrt(
        encoderSquaredErrorSum / sampleCount
    );

    const imuMAE = imuErrorSum / sampleCount;

    const imuRMSE = Math.sqrt(
        imuSquaredErrorSum / sampleCount
    );

    console.log("\nEncoder:");
    console.log("MAE:", format(toDegrees(encoderMAE)), "degrees");
    console.log("RMSE:", format(toDegrees(encoderRMSE)), "degrees");
    console.log("Maximum error:", format(
        toDegrees(encoderMaxError)
    ), "degrees");

    console.log("\nIMU:");
    console.log("MAE:", format(toDegrees(imuMAE)), "degrees");
    console.log("RMSE:", format(toDegrees(imuRMSE)), "degrees");
    console.log("Maximum error:", format(
        toDegrees(imuMaxError)
    ), "degrees");
}

// --------------------------------------------------
// Run all three experiments
// --------------------------------------------------

const experiments: ExperimentConfig[] = [
    {
        name: "A - IDEAL SENSORS",
        encoderNoise: ZERO_ENCODER_NOISE,
        imuNoise: ZERO_IMU_NOISE
    },
    {
        name: "B - RANDOM NOISE ONLY",
        encoderNoise: NOISY_ENCODER,
        imuNoise: NOISY_IMU
    },
    {
        name: "C - BIAS ONLY",
        encoderNoise: BIASED_ENCODER,
        imuNoise: BIASED_IMU
    }
];

console.log("INVERTED PENDULUM SENSOR TESTING");
console.log("================================");

for (const experiment of experiments) {
    runExperiment(experiment);
}

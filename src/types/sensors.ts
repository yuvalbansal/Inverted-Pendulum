export type SensorType =
    | "ideal"
    | "encoder"
    | "imu";

export interface SensorMeasurement {
    angle: number;
    angularVelocity: number;
    timestamp: number;
}

export interface IMURawMeasurement {
    accelerometerX: number;
    accelerometerY: number;
    gyroscopeZ: number;
    timestamp: number;
}

export interface SensorConfiguration {
    type: SensorType;
    samplingFrequency: number;
}

export interface PendulumSensor {
    read(
        trueAngle: number,
        trueAngularVelocity: number,
        simulationTime: number
    ): SensorMeasurement;

    reset(): void;
}


export interface EncoderNoiseConfig {
    // Constant angular offset (radians)
    angleBias: number;

    // Standard deviation of angular measurement noise (radians)
    angleNoiseStdDev: number;
}

export interface IMUNoiseConfig {
    // Constant gyroscope offset (rad/s)
    gyroscopeBias: number;

    // Gyroscope random noise (rad/s)
    gyroscopeNoiseStdDev: number;

    // Constant accelerometer offsets (m/s²)
    accelerometerBiasX: number;
    accelerometerBiasY: number;

    // Accelerometer random noise (m/s²)
    accelerometerNoiseStdDev: number;
}

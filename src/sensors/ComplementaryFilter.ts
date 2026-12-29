
import type {
    IMURawMeasurement,
    SensorMeasurement
} from "../types/sensors";

export class ComplementaryFilter {
    private readonly alpha: number;
    private readonly gravity: number;
    private readonly accelerationTolerance: number;

    private estimatedAngle: number;
    private lastTimestamp: number | null = null;

    constructor(
        alpha = 0.98,
        initialAngle = 0,
        gravity = 9.81,
        accelerationTolerance = 0.05
    ) {
        if (alpha < 0 || alpha > 1) {
            throw new Error("Alpha must be between 0 and 1");
        }

        this.alpha = alpha;
        this.gravity = gravity;
        this.accelerationTolerance = accelerationTolerance;
        this.estimatedAngle = initialAngle;
    }

    update(raw: IMURawMeasurement): SensorMeasurement {
        const angularVelocity = -raw.gyroscopeZ;

        if (this.lastTimestamp === null) {
            this.lastTimestamp = raw.timestamp;

            return {
                angle: this.estimatedAngle,
                angularVelocity,
                timestamp: raw.timestamp
            };
        }

        const dt = raw.timestamp - this.lastTimestamp;

        if (dt <= 0) {
            return {
                angle: this.estimatedAngle,
                angularVelocity,
                timestamp: this.lastTimestamp
            };
        }

        // Predict orientation using gyroscope.
        const gyroAngle =
            this.estimatedAngle + angularVelocity * dt;

        // Estimate orientation using accelerometer.
        const accelMagnitude = Math.hypot(
            raw.accelerometerX,
            raw.accelerometerY
        );

        const accelAngle = Math.atan2(
            -raw.accelerometerX,
            -raw.accelerometerY
        );

        // Unwrap accelerometer angle to match gyro angle.
        const unwrappedAccelAngle =
            accelAngle +
            2 * Math.PI *
            Math.round((gyroAngle - accelAngle) / (2 * Math.PI));

        // Accept accelerometer correction only when its
        // magnitude is sufficiently close to gravity.
        const accelerationReliable =
            Math.abs(accelMagnitude - this.gravity) <
            this.accelerationTolerance * this.gravity;

        if (accelerationReliable) {
            this.estimatedAngle =
                this.alpha * gyroAngle +
                (1 - this.alpha) * unwrappedAccelAngle;
        } else {
            this.estimatedAngle = gyroAngle;
        }

        this.lastTimestamp = raw.timestamp;

        return {
            angle: this.estimatedAngle,
            angularVelocity,
            timestamp: raw.timestamp
        };
    }

    reset(initialAngle = 0): void {
        this.estimatedAngle = initialAngle;
        this.lastTimestamp = null;
    }
}

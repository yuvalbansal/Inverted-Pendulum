import type { Controller } from "./Controller";
import type { PIDConfiguration } from "../types/controllers";
import type { SensorMeasurement } from "../types/sensors";

const clamp = (value: number, limit: number): number =>
    Math.max(-limit, Math.min(limit, value));

export class PIDController implements Controller {
    private angularKp = 0;
    private angularKi = 0;
    private angularKd = 0;
    private linearKp = 0;
    private linearKi = 0;
    private linearKd = 0;
    private setpoint = 0;
    private outputLimit = Infinity;
    private integralLimit = 1000;

    private angularIntegral = 0;
    private linearIntegral = 0;
    private lastTimestamp: number | null = null;
    private lastAngle: number | null = null;

    constructor(configuration: PIDConfiguration);
    constructor();
    constructor(kp: number, ki: number, kd: number, setpoint?: number, outputLimit?: number);
    constructor(
        configurationOrKp: PIDConfiguration | number = 0,
        ki = 0,
        kd = 0,
        setpoint = 0,
        outputLimit = Infinity
    ) {
        if (typeof configurationOrKp === "number") {
            this.angularKp = configurationOrKp;
            this.angularKi = ki;
            this.angularKd = kd;
            this.setpoint = setpoint;
            this.outputLimit = outputLimit;
            this.integralLimit =
                Number.isFinite(outputLimit) ? outputLimit : 1000;
        } else {
            this.applyConfiguration(configurationOrKp);
        }
    }

    update(
        measurement: SensorMeasurement,
        cartPosition = 0,
        cartVelocity = 0
    ): number {
        const angle = this.normalizeAngle(measurement.angle - this.setpoint);
        let dt = 0;

        if (this.lastTimestamp !== null) {
            dt = measurement.timestamp - this.lastTimestamp;
        }
        if (dt <= 0) {
            dt = 1 / 200;
        }

        this.angularIntegral += angle * dt;
        this.angularIntegral = clamp(this.angularIntegral, this.integralLimit);
        this.linearIntegral += cartPosition * dt;
        this.linearIntegral = clamp(this.linearIntegral, this.integralLimit);

        let angularDerivative = measurement.angularVelocity;
        if (
            this.lastAngle !== null &&
            (!Number.isFinite(angularDerivative) || angularDerivative === 0)
        ) {
            angularDerivative =
                (measurement.angle - this.lastAngle) / Math.max(dt, 1e-6);
        }

        const angularOutput =
            this.angularKp * angle +
            this.angularKi * this.angularIntegral +
            this.angularKd * angularDerivative;

        const linearOutput =
            this.linearKp * cartPosition +
            this.linearKi * this.linearIntegral +
            this.linearKd * cartVelocity;

        const output = angularOutput - linearOutput;

        this.lastTimestamp = measurement.timestamp;
        this.lastAngle = measurement.angle;

        return Number.isFinite(this.outputLimit)
            ? clamp(output, this.outputLimit)
            : output;
    }

    reset(): void {
        this.angularIntegral = 0;
        this.linearIntegral = 0;
        this.lastTimestamp = null;
        this.lastAngle = null;
    }

    setConfiguration(configuration: PIDConfiguration): void {
        this.applyConfiguration(configuration);
    }

    private applyConfiguration(configuration: PIDConfiguration): void {
        this.angularKp = configuration.angularKp;
        this.angularKi = configuration.angularKi;
        this.angularKd = configuration.angularKd;
        this.linearKp = configuration.linearKp;
        this.linearKi = configuration.linearKi;
        this.linearKd = configuration.linearKd;
        this.setpoint = configuration.setpoint ?? 0;
        this.outputLimit = configuration.outputLimit ?? Infinity;
        this.integralLimit =
            configuration.integralLimit ??
            (Number.isFinite(this.outputLimit) ? this.outputLimit : 1000);
    }

    private normalizeAngle(angle: number): number {
        return ((angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) %
            (2 * Math.PI) - Math.PI;
    }
}


import { useCallback, useEffect, useRef, useState } from "react";

import { SimulationEngine } from "../physics/SimulationEngine";
import { PIDController } from "../controllers/PIDController";
import { RotaryEncoder } from "../sensors/RotaryEncoder";

import type {
    PendulumState
} from "../types/physics";
import type { PIDConfiguration } from "../types/controllers";

import {
    DEFAULT_PARAMETERS,
    SIMULATION_DT
} from "../physics/config";

export function useSimulation() {

    const engineRef = useRef<SimulationEngine | null>(null);

    if (engineRef.current === null) {
        engineRef.current = new SimulationEngine();
    }

    const [state, setState] = useState<PendulumState>(
        () => engineRef.current!.getState()
    );

    const [running, setRunning] = useState(false);
    const [force, setForceValue] = useState(0);
    const [pidOutput, setPidOutputValue] = useState(0);
    const [speed, setSpeed] = useState(1);
    const [pidEnabled, setPidEnabledValue] = useState(false);
    const [pidConfiguration, setPidConfiguration] = useState<PIDConfiguration>({
        angularKp: 1,
        angularKi: 0,
        angularKd: 0,
        linearKp: 1,
        linearKi: 0,
        linearKd: 0,
        setpoint: 0,
        outputLimit: 100
    });

    const frameRef = useRef<number | null>(null);

    const forceRef = useRef(force);
    const pidOutputRef = useRef(pidOutput);
    const speedRef = useRef(speed);
    const pidEnabledRef = useRef(pidEnabled);
    const pidConfigurationRef = useRef(pidConfiguration);
    const pidRef = useRef<PIDController>(
        new PIDController(pidConfiguration)
    );
    const encoderRef = useRef<RotaryEncoder>(
        new RotaryEncoder(1024, 200)
    );

    const lastTimeRef = useRef<number | null>(null);
    const accumulatorRef = useRef(0);

    const setForce = useCallback((value: number) => {
        forceRef.current = value;
        setForceValue(value);
        engineRef.current!.setForce(
            value + (pidEnabledRef.current ? pidOutputRef.current : 0)
        );
    }, []);

    const setPidEnabled = useCallback((enabled: boolean) => {
        pidEnabledRef.current = enabled;
        setPidEnabledValue(enabled);

        pidRef.current.reset();
        encoderRef.current.reset();
        pidOutputRef.current = 0;
        setPidOutputValue(0);
        engineRef.current!.setForce(forceRef.current);

        if (enabled) {
            pidRef.current.setConfiguration(pidConfigurationRef.current);
            engineRef.current!.setForce(forceRef.current);
        }
    }, []);

    const updatePidConfiguration = useCallback(
        (configuration: PIDConfiguration) => {
            pidConfigurationRef.current = configuration;
            setPidConfiguration(configuration);
            pidRef.current.setConfiguration(configuration);
        },
        []
    );

    const reset = useCallback(() => {
        engineRef.current!.reset();
        pidRef.current.reset();
        encoderRef.current.reset();

        accumulatorRef.current = 0;
        lastTimeRef.current = null;

        forceRef.current = 0;
        setForceValue(0);
        pidOutputRef.current = 0;
        setPidOutputValue(0);
        engineRef.current!.setForce(0);
        setState(engineRef.current!.getState());
        setRunning(false);
    }, []);

    const toggleRunning = useCallback(() => {
        setRunning(previous => !previous);
    }, []);

    useEffect(() => {
        speedRef.current = speed;
    }, [speed]);

    useEffect(() => {

        if (!running) {
            lastTimeRef.current = null;
            return;
        }

        const engine = engineRef.current!;

        const animate = (timestamp: number) => {

            if (lastTimeRef.current === null) {
                lastTimeRef.current = timestamp;
            }

            const elapsed = Math.min(
                (timestamp - lastTimeRef.current) / 1000,
                0.1
            );

            lastTimeRef.current = timestamp;

            accumulatorRef.current +=
                elapsed * speedRef.current;

            let steps = 0;

            while (
                accumulatorRef.current >= SIMULATION_DT &&
                steps < 60
            ) {
                if (pidEnabledRef.current) {
                    const currentState = engine.getState();
                    const measurement = encoderRef.current.read(
                        currentState.angle,
                        currentState.angularVelocity,
                        engine.getTime()
                    );
                    const pidForce = pidRef.current.update(
                        measurement,
                        currentState.position,
                        currentState.velocity
                    );

                    pidOutputRef.current = pidForce;
                    setPidOutputValue(pidForce);
                    engine.setForce(forceRef.current + pidForce);
                } else {
                    engine.setForce(forceRef.current);
                }

                engine.step();

                accumulatorRef.current -= SIMULATION_DT;
                steps++;
            }

            // Prevent a stalled/background tab from accumulating a large
            // catch-up backlog and causing a visually large jump.
            if (accumulatorRef.current > SIMULATION_DT) {
                accumulatorRef.current = 0;
            }

            setState(engine.getState());

            frameRef.current = requestAnimationFrame(animate);
        };

        frameRef.current = requestAnimationFrame(animate);

        return () => {
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }

            lastTimeRef.current = null;
        };

    }, [running]);

    const updateParameters = useCallback(
        (params: typeof DEFAULT_PARAMETERS) => {
            engineRef.current!.setParameters(params);
        },
        []
    );

    return {
        state,
        running,
        force,
        pidOutput,
        speed,
        setForce,
        setSpeed,
        reset,
        toggleRunning,
        updateParameters,
        pidEnabled,
        pidConfiguration,
        setPidEnabled,
        updatePidConfiguration,
        time: engineRef.current!.getTime()
    };
}

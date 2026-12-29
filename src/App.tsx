
import SimulationCanvas from "./components/SimulationCanvas";
import { useSimulation } from "./hooks/useSimulation";
import { useState } from "react";

import ParameterPanel from "./components/ParameterPanel";
import LiveCharts from "./components/LiveCharts";
import ControllerPanel from "./components/ControllerPanel";

import {
    DEFAULT_PARAMETERS
} from "./physics/config";

import type {
    PendulumParameters
} from "./types/physics";


import "./App.css";

function App() {

    const simulation = useSimulation();

    const {
        state,
        running,
        force,
        pidOutput,
        speed,
        setForce,
        setSpeed,
        reset,
        toggleRunning,
        pidEnabled,
        pidConfiguration,
        setPidEnabled,
        updatePidConfiguration,
        time
    } = simulation;

    const angleDegrees = state.angle * 180 / Math.PI;

    const [parameters, setParameters] =
    useState<PendulumParameters>({ ...DEFAULT_PARAMETERS });

    const handleParameterChange = (
        updated: PendulumParameters
    ) => {
        setParameters(updated);
        simulation.updateParameters(updated);
    };

    return (
        <main className="app">

            <header className="header">
                <div>
                    <h1>Inverted Pendulum</h1>
                    <p>Interactive physics simulator</p>
                </div>

                <div className="status">
                    {running ? "SIMULATING" : "PAUSED"}
                </div>
            </header>

            <div className="workspace">
                <aside className="control-sidebar">
                    <ControllerPanel
                        enabled={pidEnabled}
                        configuration={pidConfiguration}
                        force={pidOutput}
                        onEnabledChange={setPidEnabled}
                        onChange={updatePidConfiguration}
                    />

                    <LiveCharts
                        state={state}
                        time={time}
                        running={running}
                    />

                    <section className="simulation-panel">
                        <h2>Controls</h2>

                        <div className="control-group">
                            <label>
                                External Force: {force.toFixed(1)} N
                            </label>

                            <input
                                type="range"
                                min="-100"
                                max="100"
                                step="0.5"
                                value={force}
                                onChange={e =>
                                    setForce(Number(e.target.value))
                                }
                            />

                            <input
                                type="number"
                                min="-100"
                                max="100"
                                step="0.5"
                                value={force}
                                onChange={e =>
                                    setForce(Number(e.target.value))
                                }
                            />
                        </div>

                        <div className="control-group">
                            <label>
                                Simulation Speed: {speed.toFixed(1)}x
                            </label>

                            <input
                                type="range"
                                min="0.5"
                                max="3"
                                step="0.5"
                                value={speed}
                                onChange={e =>
                                    setSpeed(Number(e.target.value))
                                }
                            />

                            <input
                                type="number"
                                min="0.5"
                                max="3"
                                step="0.5"
                                value={speed}
                                onChange={e =>
                                    setSpeed(Number(e.target.value))
                                }
                            />
                        </div>
                    </section>

                    <ParameterPanel
                        parameters={parameters}
                        onChange={handleParameterChange}
                    />

                </aside>

                <div className="workspace-main">
                    <section className="simulation-panel main-simulation">
                        <div className="panel-heading">
                            <h2>Simulation</h2>

                            <div className="controls">
                                <button onClick={toggleRunning}>
                                    {running ? "Pause" : "Start"}
                                </button>

                                <button onClick={reset}>
                                    Reset
                                </button>
                            </div>
                        </div>

                        <SimulationCanvas
                            state={state}
                            poleLength={0.5}
                        />
                    </section>

                    <section className="dashboard">
                        <div className="card">
                            <h3>Cart Position</h3>
                            <p>{state.position.toFixed(3)} m</p>
                        </div>

                        <div className="card">
                            <h3>Pendulum Angle</h3>
                            <p>{angleDegrees.toFixed(2)}°</p>
                        </div>

                        <div className="card">
                            <h3>Cart Velocity</h3>
                            <p>{state.velocity.toFixed(3)} m/s</p>
                        </div>

                        <div className="card">
                            <h3>Simulation Time</h3>
                            <p>{time.toFixed(2)} s</p>
                        </div>
                    </section>
                </div>
            </div>

        </main>
    );
}

export default App;

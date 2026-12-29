import { useEffect, useState } from "react";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";

import type { PendulumState } from "../types/physics";

interface LiveChartsProps {
    state: PendulumState;
    time: number;
    running: boolean;
}

interface DataPoint {
    time: number;
    position: number;
    angle: number;
    velocity: number;
    angularVelocity: number;
}

export default function LiveCharts({
    state,
    time,
    running
}: LiveChartsProps) {

    const [history, setHistory] = useState<DataPoint[]>([]);

    useEffect(() => {

        if (!running) return;

        const point: DataPoint = {
            time: Number(time.toFixed(2)),
            position: state.position,
            angle: state.angle * 180 / Math.PI,
            velocity: state.velocity,
            angularVelocity: state.angularVelocity
        };

        setHistory(previous => {

            const updated = [...previous, point];

            // Retain only the latest 500 samples
            return updated.slice(-500);
        });

    }, [state, time, running]);

    useEffect(() => {
        if (!running && time === 0) {
            setHistory([]);
        }
    }, [running, time]);

    const charts = [
        {
            key: "position" as const,
            title: "Cart Position",
            unit: "m",
            color: "#3b82f6"
        },
        {
            key: "angle" as const,
            title: "Pendulum Angle",
            unit: "degrees",
            color: "#ef4444"
        },
        {
            key: "velocity" as const,
            title: "Cart Velocity",
            unit: "m/s",
            color: "#16a34a"
        },
        {
            key: "angularVelocity" as const,
            title: "Angular Velocity",
            unit: "rad/s",
            color: "#d97706"
        }
    ];

    return (
        <section className="simulation-panel">

            <h2>Real-time Analysis</h2>

            <div className="chart-grid">

                {charts.map(chart => (

                    <div className="chart-card" key={chart.key}>

                        <h3>{chart.title}</h3>

                        <ResponsiveContainer width="100%" height={240}>
                            <LineChart data={history}>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#334155"
                                />

                                <XAxis
                                    dataKey="time"
                                    stroke="#94a3b8"
                                    tick={{ fontSize: 11 }}
                                    label={{
                                        value: "Time (s)",
                                        position: "insideBottom",
                                        offset: -5
                                    }}
                                />

                                <YAxis
                                    stroke="#94a3b8"
                                    tick={{ fontSize: 11 }}
                                    width={55}
                                />

                                <Tooltip
                                    contentStyle={{
                                        background: "#111827",
                                        border: "1px solid #334155",
                                        borderRadius: "8px"
                                    }}
                                />

                                <Legend
                                    position="bottom"
                                    wrapperStyle={{
                                        paddingTop: "15px"
                                    }}
                                />

                                <Line
                                    type="monotone"
                                    dataKey={chart.key}
                                    name={`${chart.title} (${chart.unit})`}
                                    stroke={chart.color}
                                    dot={false}
                                    isAnimationActive={false}
                                    strokeWidth={2}
                                />

                            </LineChart>
                        </ResponsiveContainer>

                    </div>

                ))}

            </div>

        </section>
    );
}
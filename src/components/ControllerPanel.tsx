import type { PIDConfiguration } from "../types/controllers";

interface ControllerPanelProps {
    enabled: boolean;
    configuration: PIDConfiguration;
    force: number;
    onEnabledChange: (enabled: boolean) => void;
    onChange: (configuration: PIDConfiguration) => void;
}

export default function ControllerPanel({
    enabled,
    configuration,
    force,
    onEnabledChange,
    onChange
}: ControllerPanelProps) {
    const update = (
        key:
            | "angularKp"
            | "angularKi"
            | "angularKd"
            | "linearKp"
            | "linearKi"
            | "linearKd",
        value: number
    ) => {
        onChange({
            ...configuration,
            [key]: value
        });
    };

    const fields: {
        key:
            | "angularKp"
            | "angularKi"
            | "angularKd"
            | "linearKp"
            | "linearKi"
            | "linearKd";
        label: string;
        min: number;
        max: number;
        step: number;
    }[] = [
        { key: "angularKp", label: "Angular Kp", min: 0, max: 100, step: 1 },
        { key: "angularKi", label: "Angular Ki", min: 0, max: 100, step: 0.1 },
        { key: "angularKd", label: "Angular Kd", min: 0, max: 100, step: 0.1 },
        { key: "linearKp", label: "Linear Kp", min: 0, max: 100, step: 0.1 },
        { key: "linearKi", label: "Linear Ki", min: 0, max: 100, step: 0.1 },
        { key: "linearKd", label: "Linear Kd", min: 0, max: 100, step: 0.1 }
    ];

    return (
        <section className="simulation-panel">
            <div className="panel-heading">
                <h2>PID Controller</h2>
                <label className="controller-toggle">
                    <input
                        type="checkbox"
                        checked={enabled}
                        onChange={e => onEnabledChange(e.target.checked)}
                    />
                    Enable PID
                </label>
            </div>

            <p className="controller-output">
                Controller output: {force.toFixed(2)} N
            </p>

            <div className="parameter-grid">
                {fields.map(field => (
                    <div className="parameter-item" key={field.key}>
                        <div className="parameter-heading">
                            <label>{field.label}</label>
                            <span>{(configuration[field.key] ?? 0).toFixed(field.step < 1 ? 1 : 0)}</span>
                        </div>

                        <input
                            type="range"
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            value={configuration[field.key] ?? 0}
                            onChange={e =>
                                update(field.key, Number(e.target.value))
                            }
                        />

                        <input
                            type="number"
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            value={configuration[field.key] ?? 0}
                            onChange={e =>
                                update(field.key, Number(e.target.value))
                            }
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
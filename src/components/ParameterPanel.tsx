import type { PendulumParameters } from "../types/physics";

interface ParameterPanelProps {
    parameters: PendulumParameters;
    onChange: (parameters: PendulumParameters) => void;
}

export default function ParameterPanel({
    parameters,
    onChange
}: ParameterPanelProps) {

    const update = (
        key: keyof PendulumParameters,
        value: number
    ) => {
        onChange({
            ...parameters,
            [key]: value
        });
    };

    const fields: {
        key: keyof PendulumParameters;
        label: string;
        unit: string;
        min: number;
        max: number;
        step: number;
    }[] = [
        {
            key: "cartMass",
            label: "Cart Mass",
            unit: "kg",
            min: 0.1,
            max: 10,
            step: 0.1
        },
        {
            key: "poleMass",
            label: "Pendulum Mass",
            unit: "kg",
            min: 0.05,
            max: 5,
            step: 0.05
        },
        {
            key: "poleLength",
            label: "Rod Length",
            unit: "m",
            min: 0.2,
            max: 2,
            step: 0.05
        },
        {
            key: "gravity",
            label: "Gravity",
            unit: "m/s²",
            min: 1,
            max: 20,
            step: 0.1
        },
        {
            key: "cartDamping",
            label: "Cart Damping",
            unit: "N·s/m",
            min: 0,
            max: 2,
            step: 0.01
        },
        {
            key: "pivotDamping",
            label: "Pivot Damping",
            unit: "N·m·s/rad",
            min: 0,
            max: 0.2,
            step: 0.001
        }
    ];

    return (
        <section className="simulation-panel">
            <h2>Physical Parameters</h2>

            <div className="parameter-grid">
                {fields.map(field => (
                    <div className="parameter-item" key={field.key}>
                        <div className="parameter-heading">
                            <label>{field.label}</label>

                            <span>
                                {parameters[field.key]} {field.unit}
                            </span>
                        </div>

                        <input
                            type="range"
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            value={parameters[field.key]}
                            onChange={e =>
                                update(field.key, Number(e.target.value))
                            }
                        />

                        <input
                            type="number"
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            value={parameters[field.key]}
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
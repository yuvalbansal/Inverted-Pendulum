
import { useEffect, useRef } from "react";
import type { PendulumState } from "../types/physics";

interface SimulationCanvasProps {
    state: PendulumState;
    poleLength: number;
}

export default function SimulationCanvas({
    state,
    poleLength
}: SimulationCanvasProps) {

    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Coordinate system
        const groundY = height * 0.75;
        const centerX = width / 2;

        // Scaling: meters to pixels
        const scale = 180;

        const worldCartX = centerX + state.position * scale;
        const wrappedCartX =
            ((worldCartX % width) + width) % width;
        const cartY = groundY - 30;

        const visualLength = poleLength * scale;

        // Ground
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(width, groundY);
        ctx.stroke();

        for (const copyOffset of [-width, 0, width]) {
            const cartX = wrappedCartX + copyOffset;

            // Cart
            ctx.fillStyle = "#2563eb";
            ctx.fillRect(
                cartX - 35,
                cartY - 20,
                70,
                40
            );

            // Wheels
            ctx.fillStyle = "#1e293b";
            ctx.beginPath();
            ctx.arc(cartX - 22, cartY + 23, 9, 0, 2 * Math.PI);
            ctx.arc(cartX + 22, cartY + 23, 9, 0, 2 * Math.PI);
            ctx.fill();

            const pivotX = cartX;
            const pivotY = cartY - 20;
            const endX =
                pivotX + visualLength * Math.sin(state.angle);
            const endY =
                pivotY - visualLength * Math.cos(state.angle);

            // Pendulum rod
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 7;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(pivotX, pivotY);
            ctx.lineTo(endX, endY);
            ctx.stroke();

            // Pendulum mass
            ctx.fillStyle = "#dc2626";
            ctx.beginPath();
            ctx.arc(endX, endY, 12, 0, 2 * Math.PI);
            ctx.fill();

            // Pivot
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(pivotX, pivotY, 7, 0, 2 * Math.PI);
            ctx.fill();
        }

    }, [state, poleLength]);

    return (
        <canvas
            ref={canvasRef}
            width={900}
            height={450}
            style={{
                width: "100%",
                height: "auto",
                display: "block"
            }}
        />
    );
}

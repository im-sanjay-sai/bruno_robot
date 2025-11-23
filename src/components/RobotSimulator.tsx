import { useEffect, useRef } from "react";
import "./RobotSimulator.css";

interface RobotState {
  x: number;
  y: number;
  rotation: number;
  status: string;
  battery: number;
}

interface Props {
  robotState: RobotState | undefined | null;
}

const RobotSimulator = ({ robotState }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !robotState) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    drawGrid(ctx, canvas.width, canvas.height);

    // Draw robot
    drawRobot(ctx, robotState, canvas.width, canvas.height);

    // Draw axes labels
    drawLabels(ctx, canvas.width, canvas.height);
  }, [robotState]);

  const drawGrid = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    const gridSize = 20;
    ctx.strokeStyle = "#e0e0e0";
    ctx.lineWidth = 1;

    // Vertical lines
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center lines (thicker)
    ctx.strokeStyle = "#999";
    ctx.lineWidth = 2;

    // Vertical center
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    // Horizontal center
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
  };

  const drawRobot = (
    ctx: CanvasRenderingContext2D,
    state: RobotState,
    width: number,
    height: number
  ) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 20; // pixels per unit

    // Convert robot coordinates to canvas coordinates
    const canvasX = centerX + state.x * scale;
    const canvasY = centerY - state.y * scale; // Invert Y for screen coordinates

    // Save context
    ctx.save();

    // Move to robot position
    ctx.translate(canvasX, canvasY);

    // Rotate based on robot rotation
    ctx.rotate((state.rotation * Math.PI) / 180);

    // Choose color based on status
    let color = "#4CAF50"; // idle - green
    if (state.status === "moving") color = "#2196F3"; // moving - blue
    if (state.status === "dancing") color = "#FF9800"; // dancing - orange
    if (state.status === "error") color = "#F44336"; // error - red

    // Draw robot body (triangle pointing up/forward)
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -15); // top point
    ctx.lineTo(-10, 10); // bottom left
    ctx.lineTo(10, 10); // bottom right
    ctx.closePath();
    ctx.fill();

    // Draw outline
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw direction indicator (small circle at the front)
    ctx.fillStyle = "#FFF";
    ctx.beginPath();
    ctx.arc(0, -10, 3, 0, Math.PI * 2);
    ctx.fill();

    // Restore context
    ctx.restore();

    // Draw position label
    ctx.fillStyle = "#333";
    ctx.font = "12px monospace";
    ctx.fillText(
      `(${state.x}, ${state.y})`,
      canvasX + 15,
      canvasY - 15
    );
  };

  const drawLabels = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    ctx.fillStyle = "#666";
    ctx.font = "14px Arial";

    // X axis label
    ctx.fillText("X", width - 20, height / 2 - 10);

    // Y axis label
    ctx.fillText("Y", width / 2 + 10, 20);

    // Origin label
    ctx.fillText("(0,0)", width / 2 + 5, height / 2 + 15);
  };

  return (
    <div className="robot-simulator">
      <div className="simulator-header">
        <h2>Robot Simulator</h2>
        <div className="legend">
          <span className="legend-item">
            <span className="color-box idle"></span> Idle
          </span>
          <span className="legend-item">
            <span className="color-box moving"></span> Moving
          </span>
          <span className="legend-item">
            <span className="color-box dancing"></span> Dancing
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={500}
        height={500}
        className="simulator-canvas"
      />
      {!robotState && (
        <div className="loading-overlay">
          <p>Initializing robot...</p>
        </div>
      )}
    </div>
  );
};

export default RobotSimulator;


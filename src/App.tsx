import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import RobotSimulator from "./components/RobotSimulator";
import "./App.css";

function App() {
  const robotState = useQuery(api.robot.getRobotState);
  const commandHistory = useQuery(api.commands.getCommandHistory, { limit: 10 });
  const recentTranscripts = useQuery(api.transcripts.getRecentTranscripts, { limit: 5 });
  const initializeRobot = useMutation(api.robot.initializeRobot);
  const createManualCommand = useMutation(api.commands.createManualCommand);

  const handleManualCommand = async (commandType: string) => {
    await createManualCommand({
      type: commandType,
      parameters: { distance: 1 },
    });
  };

  const handleReset = async () => {
    await initializeRobot({});
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🤖 Omi Robot Control</h1>
        <p className="subtitle">Voice-controlled robot simulator</p>
      </header>

      <div className="app-content">
        <div className="main-panel">
          <div className="simulator-container">
            <RobotSimulator robotState={robotState} />
          </div>

          <div className="controls-panel">
            <h3>Manual Controls</h3>
            <div className="control-buttons">
              <button
                className="control-btn"
                onClick={() => handleManualCommand("forward")}
              >
                ⬆️ Forward
              </button>
              <div className="control-row">
                <button
                  className="control-btn"
                  onClick={() => handleManualCommand("left")}
                >
                  ⬅️ Left
                </button>
                <button
                  className="control-btn stop"
                  onClick={() => handleManualCommand("stop")}
                >
                  🛑 Stop
                </button>
                <button
                  className="control-btn"
                  onClick={() => handleManualCommand("right")}
                >
                  ➡️ Right
                </button>
              </div>
              <button
                className="control-btn"
                onClick={() => handleManualCommand("backward")}
              >
                ⬇️ Backward
              </button>
              <button
                className="control-btn dance"
                onClick={() => handleManualCommand("dance")}
              >
                💃 Dance
              </button>
            </div>
            <button className="reset-btn" onClick={handleReset}>
              🔄 Reset Position
            </button>
          </div>
        </div>

        <div className="side-panel">
          <div className="info-section">
            <h3>Robot Status</h3>
            {robotState ? (
              <div className="status-info">
                <div className="status-item">
                  <span className="label">Position:</span>
                  <span className="value">
                    ({robotState.x}, {robotState.y})
                  </span>
                </div>
                <div className="status-item">
                  <span className="label">Rotation:</span>
                  <span className="value">{robotState.rotation}°</span>
                </div>
                <div className="status-item">
                  <span className="label">Status:</span>
                  <span className={`value status-${robotState.status}`}>
                    {robotState.status}
                  </span>
                </div>
                <div className="status-item">
                  <span className="label">Battery:</span>
                  <span className="value">{robotState.battery}%</span>
                </div>
              </div>
            ) : (
              <p className="loading">Loading robot state...</p>
            )}
          </div>

          <div className="info-section">
            <h3>Recent Transcripts</h3>
            <div className="transcript-list">
              {recentTranscripts && recentTranscripts.length > 0 ? (
                recentTranscripts.map((transcript) => (
                  <div key={transcript._id} className="transcript-item">
                    <span className="speaker">{transcript.speaker}:</span>
                    <span className="text">{transcript.text}</span>
                  </div>
                ))
              ) : (
                <p className="empty">No transcripts yet</p>
              )}
            </div>
          </div>

          <div className="info-section">
            <h3>Command History</h3>
            <div className="command-list">
              {commandHistory && commandHistory.length > 0 ? (
                commandHistory.map((command) => (
                  <div key={command._id} className="command-item">
                    <span className={`command-type ${command.type}`}>
                      {command.type}
                    </span>
                    <span className={`command-status ${command.status}`}>
                      {command.status}
                    </span>
                  </div>
                ))
              ) : (
                <p className="empty">No commands yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;


import { useMicrophone } from "@fishjam-cloud/react-client";

export const MicrophoneSettings = () => {
  const {
    isMicrophoneMuted,
    toggleMicrophoneMute,
    microphoneDevices,
    selectMicrophone,
  } = useMicrophone();

  return (
    <div className="demo-row">
      <label className="demo-field">
        Select microphone
        <select
          className="demo-input"
          onChange={(e) => {
            selectMicrophone(e.target.value);
          }}
        >
          {microphoneDevices.map((device) => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label}
            </option>
          ))}
        </select>
      </label>

      <button
        className="fjx-btn fjx-btn--secondary"
        onClick={toggleMicrophoneMute}
      >
        {isMicrophoneMuted ? "Unmute microphone" : "Mute microphone"}
      </button>
    </div>
  );
};

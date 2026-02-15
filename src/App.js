import React, { useState, useRef } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [metadata, setMetadata] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, {
        type: "audio/webm"
      });

      const formData = new FormData();
      formData.append("file", blob, "recording.webm");

      try {
        const response = await axios.post(
          "http://localhost:8000/process-audio?mode=api",
          formData
        );

        console.log(response.data);

        setTranscript(response.data.transcript);
        setMetadata(response.data.metadata);
      } catch (error) {
        console.error(error);
        alert("API call failed");
      }
    };

    mediaRecorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  return (
    <div className="app">
      <div className="card">
        <h1>🌿 No Food Waste — API Tester</h1>

        <div className="button-container">
          {!recording ? (
            <button className="record-btn" onClick={startRecording}>
              🎙 Start Recording
            </button>
          ) : (
            <button className="stop-btn" onClick={stopRecording}>
              ⏹ Stop Recording
            </button>
          )}
        </div>

        <div className="section-title">Transcript</div>
        <textarea
          className="transcript-box"
          value={transcript}
          readOnly
        />

        <div className="section-title">Metadata</div>
        <div className="metadata-box">
          {metadata ? JSON.stringify(metadata, null, 2) : "No data"}
        </div>
      </div>
    </div>
  );
}

export default App;


import { useEffect, useState } from "react";

function App() {
  const [backendStatus, setBackendStatus] = useState("Connecting...");

  useEffect(() => {
    fetch("http://localhost:3001/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend connection failed");
        }
        return response.json();
      })
      .then((data) => {
        setBackendStatus(data.message);
      })
      .catch(() => {
        setBackendStatus("Unable to connect to backend");
      });
  }, []);

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Conversations with Che</h1>
      <p>Historical Figure Interactive Chatbot</p>

      <h2>Backend Status</h2>
      <p>{backendStatus}</p>
    </main>
  );
}

export default App;

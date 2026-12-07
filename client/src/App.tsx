import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetch(import.meta.env.VITE_API_URL)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Request failed");
        }
        return res.json();
      })
      .then((data) => {
        setMessage(data.message);
        setConnected(true);
      })
      .catch((error) => {
        console.error(error);
        setMessage("Could not connect to backend");
      });
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center">

      <h1 className="text-6xl font-bold text-red-600">
        CaseZero
      </h1>

      <p className="mt-4 text-xl text-gray-400">
        Everyone has secrets. Only one is guilty.
      </p>

      <p className="mt-8 text-white">
        {message || "Connecting..."}
      </p>

      {connected && (
        <p className="mt-2 text-green-500">
          Backend connected successfully
        </p>
      )}

    </div>
  );
}

export default App;
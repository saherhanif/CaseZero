import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainMenu from "./pages/MainMenu";
import NewGame from "./pages/NewGame";
import CaseBriefing from "./pages/CaseBriefing";
import Investigation from "./pages/Investigation";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<MainMenu />} />

        <Route path="/new-game" element={<NewGame />} />

        <Route
          path="/game/:gameId/briefing"
          element={<CaseBriefing />}
        />
        <Route
          path="/game/:gameId/investigation"
          element={<Investigation />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
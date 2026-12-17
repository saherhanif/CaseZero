import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainMenu from "./pages/MainMenu";
import NewGame from "./pages/NewGame";
import CaseBriefing from "./pages/CaseBriefing";
import Investigation from "./pages/Investigation";
import CaseResults from "./pages/CaseResults";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainMenu />} />

        <Route path="/new-game" element={<NewGame />} />

        <Route path="/game/:gameId/briefing" element={<CaseBriefing />} />
        <Route path="/game/:gameId/investigation" element={<Investigation />} />
        <Route path="/game/:gameId/results" element={<CaseResults />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

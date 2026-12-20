import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { useGame } from "./store/GameContext.jsx";
import Layout from "./components/Layout.jsx";
import Landing from "./pages/Landing.jsx";
import WarRoom from "./pages/WarRoom.jsx";
import Play from "./pages/Play.jsx";
import Duel from "./pages/Duel.jsx";
import { TournamentList, TournamentDetail } from "./pages/Tournaments.jsx";
import Squad from "./pages/Squad.jsx";
import Ranks from "./pages/Ranks.jsx";
import Profile from "./pages/Profile.jsx";
import LiveRoom from "./pages/LiveRoom.jsx";
import Learn, { Practice } from "./pages/Learn.jsx";
import Daily from "./pages/Daily.jsx";

export default function App() {
  const { player, squad, joinSquad } = useGame();
  const { pathname } = useLocation();
  const [qs, setQs] = useSearchParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Squad invite links: /?squad=CODE&sn=Name
  useEffect(() => {
    const code = qs.get("squad");
    if (player && code && !squad) {
      joinSquad(code);
      setQs({});
    }
  }, [player]);

  if (!player) return <Landing />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<WarRoom />} />
        <Route path="/play/:tid" element={<Play />} />
        <Route path="/duel" element={<Duel />} />
        <Route path="/room" element={<LiveRoom />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/practice/:tid" element={<Practice />} />
        <Route path="/daily/:game" element={<Daily />} />
        <Route path="/room/:code" element={<LiveRoom key="room" />} />
        <Route path="/tournaments" element={<TournamentList />} />
        <Route path="/tournaments/:id" element={<TournamentDetail />} />
        <Route path="/squad" element={<Squad />} />
        <Route path="/ranks" element={<Ranks />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

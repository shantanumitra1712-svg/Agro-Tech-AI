import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import WeatherPage from "./pages/WeatherPage.jsx";
import IrrigationPage from "./pages/IrrigationPage.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";
import DiseasePage from "./pages/DiseasePage.jsx";
import MarketPage from "./pages/MarketPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="weather" element={<WeatherPage />} />
        <Route path="irrigation" element={<IrrigationPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="disease" element={<DiseasePage />} />
        <Route path="markets" element={<MarketPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

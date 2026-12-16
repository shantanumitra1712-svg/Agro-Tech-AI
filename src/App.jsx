import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";

const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const WeatherPage = lazy(() => import("./pages/WeatherPage.jsx"));
const IrrigationPage = lazy(() => import("./pages/IrrigationPage.jsx"));
const AssistantPage = lazy(() => import("./pages/AssistantPage.jsx"));
const DiseasePage = lazy(() => import("./pages/DiseasePage.jsx"));
const MarketPage = lazy(() => import("./pages/MarketPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));

export default function App() {
  return (
    <Suspense fallback={<div className="loading-panel">Loading Agrotech AI…</div>}>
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
    </Suspense>
  );
}

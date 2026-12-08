import React from "react";
import { MicrogridProvider, useMicrogrid } from "./context/MicrogridContext";
import { Navbar } from "./components/Navbar";
import { HomeDashboard } from "./components/HomeDashboard";
import { ForecastView } from "./components/ForecastView";
import { LoadsView } from "./components/LoadsView";
import { AlertsView } from "./components/AlertsView";
import { AssistantReportsView } from "./components/AssistantReportsView";

function AppShell() {
  const { activeTab } = useMicrogrid();

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-x-hidden">
      {/* Ambient Solar-Emerald & Deep-Slate Atmospheric Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-primary-container/15 blur-3xl" />
        <div className="absolute top-1/3 -right-28 w-80 h-80 rounded-full bg-secondary-container/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-72 rounded-full bg-primary-container/10 blur-3xl" />
      </div>

      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12">
        {activeTab === "home" && <HomeDashboard />}
        {activeTab === "forecast" && <ForecastView />}
        {activeTab === "loads" && <LoadsView />}
        {activeTab === "alerts" && <AlertsView />}
        {activeTab === "assistant" && <AssistantReportsView />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MicrogridProvider>
      <AppShell />
    </MicrogridProvider>
  );
}

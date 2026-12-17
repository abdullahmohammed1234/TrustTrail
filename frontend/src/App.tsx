import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AcademyProvider } from "./context/AcademyContext";
import { InvestigationProvider } from "./context/InvestigationContext";
import { SimulatorProvider } from "./context/SimulatorContext";
import { AboutPage } from "./pages/AboutPage";
import { AcademyChallengePage } from "./pages/AcademyChallengePage";
import { AcademyPage } from "./pages/AcademyPage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { LandingPage } from "./pages/LandingPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { ProductPage } from "./pages/ProductPage";
import { ReportPage } from "./pages/ReportPage";
import { SimulatorPage } from "./pages/SimulatorPage";
import { SimulatorScenarioPage } from "./pages/SimulatorScenarioPage";
import { WorkspacePage } from "./pages/WorkspacePage";

export default function App() {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [apiVersion, setApiVersion] = useState<string | undefined>();

  return (
    <InvestigationProvider>
      <AcademyProvider>
        <SimulatorProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/academy" element={<AcademyPage />} />
            <Route path="/academy/challenge/:challengeId" element={<AcademyChallengePage />} />
            <Route path="/academy/simulator" element={<SimulatorPage />} />
            <Route path="/academy/simulator/:scenarioId" element={<SimulatorScenarioPage />} />
            <Route
              path="/investigate"
              element={
                <WorkspacePage
                  apiOnline={apiOnline}
                  apiVersion={apiVersion}
                  setApiOnline={setApiOnline}
                  setApiVersion={setApiVersion}
                />
              }
            />
            <Route
              path="/report"
              element={<ReportPage apiOnline={apiOnline} apiVersion={apiVersion} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SimulatorProvider>
      </AcademyProvider>
    </InvestigationProvider>
  );
}

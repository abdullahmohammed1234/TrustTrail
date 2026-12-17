import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { InvestigationProvider } from "./context/InvestigationContext";
import { ReportPage } from "./pages/ReportPage";
import { WorkspacePage } from "./pages/WorkspacePage";

export default function App() {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [apiVersion, setApiVersion] = useState<string | undefined>();

  return (
    <InvestigationProvider>
      <Routes>
        <Route
          path="/"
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
    </InvestigationProvider>
  );
}

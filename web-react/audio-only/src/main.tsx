import "@fishjam-cloud/design-system/fonts.css";
import "@fishjam-cloud/design-system/tokens.css";
import "@fishjam-cloud/design-system/base.css";
import "@fishjam-cloud/design-system/primitives.css";
import "./demo.css";

import { FishjamProvider } from "@fishjam-cloud/react-client";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <FishjamProvider fishjamId={import.meta.env.VITE_FISHJAM_ID}>
      <App />
    </FishjamProvider>
  </StrictMode>,
);

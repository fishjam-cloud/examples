import "@fishjam-cloud/design-system/fonts.css";
import "@fishjam-cloud/design-system/tokens.css";
import "@fishjam-cloud/design-system/base.css";
import "@fishjam-cloud/design-system/primitives.css";
import "./demo.css";

import { FishjamProvider } from "@fishjam-cloud/react-client";
import React from "react";
import ReactDOM from "react-dom/client";

import { App } from "./components/App";

const fishjamId = import.meta.env.VITE_FISHJAM_ID ?? "http://localhost:5555";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <FishjamProvider fishjamId={fishjamId} debug>
      <App />
    </FishjamProvider>
  </React.StrictMode>,
);

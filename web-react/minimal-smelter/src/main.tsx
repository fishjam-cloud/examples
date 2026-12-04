import "@fishjam-cloud/design-system/fonts.css";
import "@fishjam-cloud/design-system/tokens.css";
import "@fishjam-cloud/design-system/base.css";
import "@fishjam-cloud/design-system/primitives.css";
import "./demo.css";

import { FishjamProvider } from "@fishjam-cloud/react-client";
import React from "react";
import ReactDOM from "react-dom/client";

import { App } from "./components/App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <FishjamProvider fishjamId={import.meta.env.VITE_FISHJAM_ID}>
      <App />
    </FishjamProvider>
  </React.StrictMode>,
);

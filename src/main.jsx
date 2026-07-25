import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import History from "./History.jsx";
import { GlobalProvider } from "./context/global-context.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <GlobalProvider>
        <div className="grid min-h-screen grid-cols-[18rem_1fr]">
          <History />
          <App />
        </div>
      </GlobalProvider>
    </div>
  </StrictMode>,
);

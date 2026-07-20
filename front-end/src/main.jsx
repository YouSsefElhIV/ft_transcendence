import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { WebsocketProvider } from "./WebSocket/websocketContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <WebsocketProvider>
        <App />
      </WebsocketProvider>
    </BrowserRouter>
  </StrictMode>
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { WebsocketProvider } from "./WebSocket/websocketContext.jsx";
import { Toaster } from "sonner";
import { Notification } from "./WebSocket/notification.jsx";

createRoot(document.getElementById("root")).render(
  // <StrictMode>
    <WebsocketProvider>
      <App />
    </WebsocketProvider>
  // </StrictMode>
);

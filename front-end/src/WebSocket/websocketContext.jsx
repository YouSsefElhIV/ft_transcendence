import { useEffect, useContext, useState, createContext } from "react";

import Websocket from "./websocket";

const WebsocketContext = new createContext(null);

export function WebsocketProvider({ children, enabled }) {
    const [connect, setConnect] = useState(false);
    const [session, setSession] = useState(0);

    // Websocket.client.onConnect = () => { setConnect(true); setSession(s => s + 1); };

    useEffect(() => {
        Websocket.client.onConnect = () => {
            console.info("the websocket is connect to backend endpoint");
            setConnect(true);
            setSession(s => s + 1);
        }
        Websocket.client.onDisconnect = () => {
            console.log("the client is desconnected!");
            setConnect(false);
        }
        Websocket.client.onStompError = () => {
            console.log("they are some issue in STOMP connection!");
            setConnect(false);
        }
        Websocket.client.onWebSocketClose = event => {
            console.warn("[STOMP] socket closed", event.code, event.reason);
            setConnect(false);
        }
        Websocket.client.onWebSocketError = event => {
            console.error("[STOMP] socket error", event);
            setConnect(false);
        }
        Websocket.client.onHeartbeatLost = () => {
            console.error("[STOMP] incoming heartbeat lost");
        }
        Websocket.activate();

        return () => {
            Websocket.disconnect();
            setConnect(false);
        }
    }, []);

    useEffect(() => {
    if (enabled) {
      Websocket.activate();
    } else {
      Websocket.disconnect();
      setConnect(false);
    }
  }, [enabled]);

    return (
        <WebsocketContext.Provider value={{ Websocket, connect, session }}>
            {children}
        </WebsocketContext.Provider>
    )
}

export function useWebsocket() {
    return useContext(WebsocketContext);
}
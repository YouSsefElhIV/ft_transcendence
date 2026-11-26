import { useEffect, useContext, useState, createContext } from "react";

import Websocket from "./websocket";

const WebsocketContext = new createContext(null);

export function WebsocketProvider({ children, enabled }) {
    const [connect, setConnect] = useState(false);

    useEffect(() => {
        Websocket.client.onConnect = () => {
            setConnect(true);
        }
        Websocket.client.onDisconnect = () => {
            setConnect(false);
        }
        Websocket.client.onStompError = () => {
            setConnect(false);
        }
        Websocket.client.onWebSocketClose = () => {
            setConnect(false);
        }
        Websocket.client.onWebSocketError = () => {
            setConnect(false);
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
        <WebsocketContext.Provider value={{ Websocket, connect }}>
            {children}
        </WebsocketContext.Provider>
    )
}

export function useWebsocket() {
    return useContext(WebsocketContext);
}
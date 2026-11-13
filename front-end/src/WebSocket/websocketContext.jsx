import { useEffect, useContext, useState, createContext } from "react";

import Websocket from "./websocket";

const WebsocketContext = new createContext(null);

export function WebsocketProvider({ children }) {
    const [connect, setConnect] = useState(false);
    // const [session, setSession] = useState(0);

    // Websocket.client.onConnect = () => { setConnect(true); setSession(s => s + 1); };

    useEffect(() => {
        Websocket.client.onConnect = () => {
            console.log("the websocket is connect to backend endpoint");
            setConnect(true);
        }
        Websocket.client.onDisconnect = () => {
            console.log("the client is desconnected!");
            setConnect(false);
        }
        Websocket.client.onStompError = () => {
            console.log("they are some issue in STOMP connection!");
        }
        Websocket.activate();

        return () => {
            Websocket.disconnect();
        }
    }, []);

    return (
        <WebsocketContext.Provider value={{ Websocket, connect }}>
            {children}
        </WebsocketContext.Provider>
    )
}

export function useWebsocket() {
    return useContext(WebsocketContext);
}
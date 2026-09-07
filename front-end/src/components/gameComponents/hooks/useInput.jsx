import { useContext, useEffect, useState } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { gameContext } from "../game";
import { useGameStore } from "../../../store/gameStore";

export default function useInput(url) {
    const { Websocket, connect } = useWebsocket();
    const [message, setMessage] = useState(null);
    const id = useGameStore(state => state.id);

    useEffect(() => {
        if (!connect || id == 0)
            return ;
        const sub = Websocket.subscribe(url, (msg) => {
            setMessage(JSON.parse(msg.body));
        });

        return () => {
            sub.unsubscribe();
        }

    }, [connect, url])

    function sendMessge(destination, msg) {
        Websocket.publish(destination, msg);
    }

    return ({
        message,
        sendMessge
    })


}
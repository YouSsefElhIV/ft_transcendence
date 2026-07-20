import { useContext, useEffect, useState } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { gameContext } from "../game";

export default function useInput(url) {
    const { Websocket, connect } = useWebsocket();
    const [message, setMessage] = useState(null);

    const {player } = useContext(gameContext);

    useEffect(() => {
        if (!connect)
            return ;
        const sub = Websocket.subscribe(url, (msg) => {
            console.log(msg.body);
            setMessage(JSON.parse(msg.body));
        });

        return () => {
            sub.unsubscribe();
        }

    }, [player.id, connect, url])

    function sendMessge(destination, msg) {
        Websocket.publish(destination, msg);
    }

    return ({
        message,
        sendMessge
    })


}
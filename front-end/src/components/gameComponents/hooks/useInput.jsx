import { useEffect, useState } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useGameStore } from "../../../store/gameStore";
import { usePlayer } from "../../../store/playerStore";

export default function useInput(url) {
    const { Websocket, connect } = useWebsocket();
    const [message, setMessage] = useState(null);
    const id = useGameStore(state => state.id);
    const [prvMsg, setPrvMsg] = useState(null);
    const gameType = useGameStore(state => state.gameType);

    const { whitePlayer, blackPlayer } = usePlayer();

    useEffect(() => {
        if (!connect || id == 0)
            return;

            const sub = Websocket.subscribe(url, (msg) => {
                setMessage(JSON.parse(msg.body));
            });

            // return () => {
            //     sub.unsubscribe();
            // }
        if (!whitePlayer.isYou && !blackPlayer.isYou) {
            const sub = Websocket.subscribe("/topic/game/" + gameType + "/" + id + "/chat/spectators", (msg) => {
                setPrvMsg(JSON.parse(msg.body));
            });
            return () => {
                sub.unsubscribe();
            }
        }
        return () => {sub.unsubscribe()}

    }, [connect, url, id, blackPlayer.isYou, whitePlayer.isYou])

    function sendMessge(destination, msg) {
        Websocket.publish(destination, msg);
    }

    return ({
        message,
        sendMessge,
        prvMsg
    })


}
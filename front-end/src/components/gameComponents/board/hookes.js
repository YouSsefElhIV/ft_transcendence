import { useEffect } from "react";
import { updateStyle } from "./style";
import { addBlackCapture, addMove, addWhiteCapture, setBoard, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { sendPremove } from "./piecePromotion";
import { usePlayer } from "../../../store/playerStore";
import { isTrue, useGameSettingStore } from "../../../store/gameSettingStore";
import { play } from "../../../utils/audio";


export function useWebsocketHook() {
    const id = useGameStore(state => state.id);
    const { Websocket, connect, session } = useWebsocket();
    const isBlack = usePlayer(state => state.blackPlayer?.isYou);
    const sound_effect = useGameSettingStore(state => state.sound_effects);
    const gameType = useGameStore(state => state.gameType);

    useEffect(() => {

        if (!connect || id == 0)
            return;

        const subMove = Websocket.subscribe(
            `/topic/game/${gameType}/${id}/move`,
            (msg) => {
                try {
                    body = JSON.parse(msg.body);

                    if (!body || typeof body !== "object" || Array.isArray(body))
                        return;
                    const newBoard = {
                        fen: body.newfen,
                        from: body.moveFrom,
                        to: body.moveTo,
                        whiteTime: Number(body.whiteTime),
                        blackTime: Number(body.blackTime),
                        san: body.san,
                        turn: body?.newfen?.split(" ")[1],
                        isGhost: false,
                    }
                    setBoard(newBoard);
                    if (typeof body.whiteCapture === "string" && body.whiteCapture)
                        addWhiteCapture(body.whiteCapture);

                    if (typeof body.blackCapture === "string" && body.blackCapture)
                        addBlackCapture(body.blackCapture);
                    const move = {
                        blackCapture: useBoardStore.getState().blackCapture,
                        fen: body.newfen,
                        from: body.moveFrom,
                        san: body.san,
                        to: body.moveTo,
                        whiteCapture: useBoardStore.getState().whiteCapture,
                    }
                    addMove(move);
                    if (isTrue(sound_effect)) {
                        play(body.effect ? body.effect : "move");
                    }
                    if (isBlack && body.turn == "w" || !isBlack && body.turn == "b")
                        sendPremove(Websocket, body.newfen);
                } catch (e) { }
            }
        );
        return () => {
            subMove.unsubscribe();
        };

    }, [connect, id, gameType, session, Websocket, isBlack, sound_effect]);
}
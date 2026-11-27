import { useEffect } from "react";
import { updateStyle } from "./style";
import { addBlackCapture, addMove, addWhiteCapture, setBoard, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { sendPremove } from "./piecePromotion";
import { usePlayer } from "../../../store/playerStore";
import { isTrue, useGameSettingStore } from "../../../store/gameSettingStore";
import { play } from "../../../utils/audio";


export function useBoard({ setSquareStyle }) {
    const fen = useBoardStore(state => state.fen);
    useEffect(() => {
        if (fen) {
            updateStyle(setSquareStyle, null);
        }

    }, [fen]);
}


export function useWebsocketHook() {
    const id = useGameStore(state => state.id);
    const { Websocket, connect, session } = useWebsocket();
    const isBlack = usePlayer(state => state.blackPlayer.isYou);
    const sound_effect = useGameSettingStore(state => state.sound_effects);
    const gameType = useGameStore(state => state.gameType);

    useEffect(() => {

        if (!connect || id == 0)
            return;

        const subMove = Websocket.subscribe(
            `/topic/game/${gameType}/${id}/move`,
            (msg) => {
                const body = JSON.parse(msg.body);
                const newBoard = {
                    fen: body.newfen,
                    from: body.moveFrom,
                    to: body.moveTo,
                    whiteTime: Number(body.whiteTime),
                    blackTime: Number(body.blackTime),
                    san: body.san,
                    turn: body.turn,
                    isGhost: false,
                }
                setBoard(newBoard);
                if (body.whiteCapture)
                    addWhiteCapture(body.whiteCapture);
                if (body.blackCapture)
                    addBlackCapture(body.blackCapture);
                const move = {
                    blackCapture: useBoardStore.getState().blackCapture,
                    btime: body.blackTime,
                    fen: body.newfen,
                    from: body.moveFrom,
                    san: body.san,
                    to: body.moveTo,
                    wtime: body.whiteTime,
                    whiteCapture: useBoardStore.getState().whiteCapture,
                }
                addMove(move);
                if (isTrue(sound_effect)) {
                    play(body.effect ? body.effect : "move");
                }
                if (isBlack && body.turn == "w" || !isBlack && body.turn == "b")
                    sendPremove(Websocket, body.newfen);
            }
        );
        return () => {
            subMove.unsubscribe();
        };

    }, [connect, id, gameType, session]);
}
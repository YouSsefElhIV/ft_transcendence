import { Chess } from "chess.js";
import { useContext, useEffect } from "react";
import { updateStyle } from "./style";
import { setBoard, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { sendPremove } from "./piecePromotion";
import { usePlayer } from "../../../store/playerStore";


export function useBoard({setSquareStyle}) {
    const fen = useBoardStore(state => state.fen);
    useEffect(() => {
        if (fen) {
            updateStyle(setSquareStyle);
        }

    }, [fen]);
}


export function useWebsocketHook({setSquareStyle}) {
    const id = useGameStore(state => state.id);
    const { Websocket, connect} = useWebsocket();
    const prmoves = useBoardStore(state => state.prmoves);
    const isBlack = usePlayer(state => state.blackPlayer.isYou);

    useEffect(() => {

        if (!connect || id == 0)
            return;
    
        const subMove = Websocket.subscribe(
            `/topic/game/${id}/move`,
            (msg) => {
                const body = JSON.parse(msg.body);

                console.log("the new fen is ==> " + body.newfen);
    
                const chess = new Chess(body.newfen);

                updateStyle(setSquareStyle);
                // addMove(body.moves);
                const newBoard = {
                    fen : body.newfen,
                    from : body.moveFrom,
                    to: body.moveTo,
                    whiteCapture: body.whiteCapture,
                    blackCapture: body.blackCapture,
                    whiteTime: Number(body.whiteTime),
                    blackTime: Number(body.blackTime),
                    san: body.san,
                    moves: body.moves,
                    turn: chess.turn(),
                    isGhost: false,
                }
                setBoard(newBoard);
                // setTime("black", Number(body.blackTime))
                // setTime("white", Number(body.whiteTime));
                // ------ send premoves ----------
                if (isBlack && chess.turn() == "b" || !isBlack && chess.turn() == "w")
                    sendPremove(Websocket, body.newfen);
            }
        );
        return () => {
            subMove.unsubscribe();
        };
    
    }, [connect, id]);
}
import { Chess } from "chess.js";
import { useContext, useEffect } from "react";
import { updateStyle } from "./style";
import { setBoard, useBoardStore } from "../../../store/boardStore";
import { setWinner, useGameStore } from "../../../store/gameStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { sendPremove } from "./piecePromotion";
import { usePlayer } from "../../../store/playerStore";

import { setSound } from "../../../store/soundStore";


// ------------------------------------------[ sounds ]------------------------------------

import endGame from '../../../assets/sounds/game_over.mp3'
import moveSound from "../../../assets/sounds/move.mp3"
import { isTrue, useGameSettingStore } from "../../../store/gameSettingStore";
import { setStatus } from "../../../store/StatusStore";

// ------------------------------------------[ endSound ]----------------------------------


export function useBoard({ setSquareStyle }) {
    const fen = useBoardStore(state => state.fen);
    useEffect(() => {
        if (fen) {
            updateStyle(setSquareStyle, null);
        }

    }, [fen]);
}


export function useWebsocketHook({ setSquareStyle }) {
    const id = useGameStore(state => state.id);
    const { Websocket, connect } = useWebsocket();
    const prmoves = useBoardStore(state => state.prmoves);
    const isBlack = usePlayer(state => state.blackPlayer.isYou);
    const sound_effect = useGameSettingStore(state => state.sound_effects);

    useEffect(() => {

        if (!connect || id == 0)
            return;

        const subMove = Websocket.subscribe(
            `/topic/game/${id}/move`,
            (msg) => {
                const body = JSON.parse(msg.body);

                console.log(body);

                const chess = new Chess(body.newfen);

                updateStyle(setSquareStyle, null);
                // addMove(body.moves);
                const newBoard = {
                    fen: body.newfen,
                    from: body.moveFrom,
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
                try {
                    const getMove = new Chess(body.oldfen);
                    const moves = getMove.move({ from: body.moveFrom, to: body.moveTo, promotion: body.promotion });
                    if (moves.isCapture() || moves.isEnPassant()) {
                        setSound("capture")
                        console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
                    }
                    else if (moves.isKingsideCastle() || moves.isQueensideCastle()) {
                        setSound("castle");
                    }

                    else if (moves.isPromotion()) {
                        setSound("promotion");
                    }
                    else
                        setSound("move");
                    getMove.load(body.newfen);
                    if (getMove.isGameOver()) {
                        if (isTrue(sound_effect)) {
                            const sound = new Audio(endGame);
                            sound.play();
                        }
                        setStatus("FINISHED");
                    }

                } catch (e) {
                    console.log(e);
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
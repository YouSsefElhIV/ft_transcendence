import { Chess } from "chess.js";
import { useEffect } from "react";
import { updateStyle } from "./style";
import { addBlackCapture, addMove, addWhiteCapture, setBoard, useBoardStore } from "../../../store/boardStore";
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
import { play } from "../../../utils/audio";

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
    // const prmoves = useBoardStore(state => state.prmoves);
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


                // addMove(body.moves);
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
                console.log(body);
                setBoard(newBoard);
                addWhiteCapture(body.whiteCapture);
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
                console.log(isTrue(sound_effect));
                if (isTrue(sound_effect)) {
                    // setSound(body.effect ? body.effect : "move");
                    play(body.effect ? body.effect : "move");
                }
                // try {
                //     const getMove = new Chess(body.oldfen);
                //     const moves = getMove.move({ from: body.moveFrom, to: body.moveTo, promotion: body.promotion });
                //     if (moves.isCapture() || moves.isEnPassant()) {
                //         setSound("capture")
                //         console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
                //     }
                //     else if (moves.isKingsideCastle() || moves.isQueensideCastle()) {
                //         setSound("castle");
                //     }

                //     else if (moves.isPromotion()) {
                //         setSound("promotion");
                //     }
                //     else
                //         setSound("move");
                //     getMove.load(body.newfen);
                //     if (getMove.isGameOver()) {
                //         if (isTrue(sound_effect)) {
                //             const sound = new Audio(endGame);
                //             sound.play();
                //         }
                //         setStatus("FINISHED");
                //     }

                // } catch (e) {
                //     console.log(e);
                // }

                // setTime("black", Number(body.blackTime))
                // setTime("white", Number(body.whiteTime));
                // ------ send premoves ----------

                if (isBlack && body.turn == "w" || !isBlack && body.turn == "b")
                    sendPremove(Websocket, body.newfen);
            }
        );
        return () => {
            subMove.unsubscribe();
        };

    }, [connect, id]);
}
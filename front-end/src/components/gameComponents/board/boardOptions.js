
import { Chess, Move } from "chess.js";
import { addPremove, setBoard, setGhost, setPremove, useBoardStore } from "../../../store/boardStore";
import { usePlayer } from "../../../store/playerStore";
import { onPieceDrop } from "./boardActions";
import { updateStyle } from "./style";
import { isTrue, useGameSettingStore } from "../../../store/gameSettingStore";
import { useEffect } from "react";
import { setSound, useSoundStore } from "../../../store/soundStore";

// ------------------------------------[ sounds ]------------------------------------

import moveSound from "../../../assets/sounds/move.mp3"
import captureSound from "../../../assets/sounds/capture.mp3"
import checkSound from "../../../assets/sounds/check.mp3"
import castle from "../../../assets/sounds/castle.mp3"
import promotionSound from "../../../assets/sounds/promote.mp3"
import { useGameStore } from "../../../store/gameStore";
import { defaultPieces } from "react-chessboard";

// ------------------------------------[ endSound ]----------------------------------


function onSquareRightClick(square, piece, setSquareStyle, squareStyle) {
    const from = useBoardStore.getState().from;
    const to = useBoardStore.getState().to;
    const isPremove = useBoardStore.getState().isPremove;
    const moves = useBoardStore.getState().moves;
    const isGhost = useBoardStore.getState().isGhost;
    // updateStyle(setSquareStyle);

    if (isPremove || isGhost) {
        setPremove(false);
        setGhost(false);
        // setPremoveTo(null);
        // setPremoveFrom(null);
        addPremove(null);
        // console.log
        setBoard({
            fen: moves[moves.length - 1].fen,
            to: moves[moves.length - 1].to,
            from: moves[moves.length - 1].from,
            go: moves.length - 1
        })
    }
    updateStyle(setSquareStyle);

    // setSquareStyle(prev => {

    //     if (prev[square.square]) {
    //         if (square.square == from || square.square == to) {
    //             if (prev[square.square].backgroundColor == "rgba(255,238,140,.5)") {
    //                 return {
    //                     ...prev,
    //                     [square.square]: {
    //                         backgroundColor: "rgba(255, 0, 0, 0.6)",
    //                     }
    //                 }
    //             }
    //             else {
    //                 return {
    //                     ...prev,
    //                     [square.square]: {
    //                         backgroundColor: "rgba(255,238,140,.5)",
    //                     }
    //                 }
    //             }
    //         }
    //         // else {
    //         //     const newStyle = {...prev};
    //         //     delete newStyle[square.square];
    //         //     return newStyle;
    //         // }
    //     }
    //     else {
    //         return {
    //             ...prev,
    //             [square.square]: {
    //                 backgroundColor: "rgba(5, 5, 5, 0.6)",
    //             }
    //         }
    //     }
    // })
}




export function boardOptions({ onDrop, onClick, squareStyle, setSquareStyle, squarClick }= {}) {
    const fen = useBoardStore(state => state.fen);
    const isGhost = useBoardStore(state => (state.isGhost));
    const { whitePlayer } = usePlayer();
    // const colore = whitePlayer.isYou === false ? "black" : "white";
    const p = useGameSettingStore(state => state.boardPosition);
    const moves = useBoardStore(state => (state.moves));
    const chess = new Chess(fen, { skipValidation: true });
    const sound = useSoundStore(state => state.sound);
    const isPremove = useBoardStore(state => state.isPremove);
    const sound_effects = useGameSettingStore(state => state.sound_effects);
    const animation = useGameSettingStore(state => state.animation);
    const theme = useGameSettingStore(state => state.theme);
    const dark = useGameSettingStore(state => state.dark);
    const light = useGameSettingStore(state => state.light);

    // console.log("colore is ==> " + colore + "is you => " + whitePlayer.isYou);


    // const GohstStyleD = isGhost ? "rgba(147, 167, 194, 0.5)" : "#0B1629"
    // // const GohstStyleD = isGhost ? "rgba(147, 167, 194, 1)" : "#16233e85"
    // // const GohstStyleW = isGhost ? "rgba(255, 255, 157, 0.57)" : "#997E25"
    // const GohstStyleW = isGhost ? "rgba(255, 255, 157, 0.57)" : "white"

//     const GohstStyleD = isGhost ? "rgba(181, 136, 99, 0.55)" : "#B58863";
// const GohstStyleW = isGhost ? "rgba(240, 217, 181, 0.60)" : "#F0D9B5";

// const GohstStyleD = isGhost ? "rgba(140, 162, 173, 0.60)" : "#8CA2AD";
// const GohstStyleW = isGhost ? "rgba(222, 227, 230, 0.60)" : "#DEE3E6";

const GohstStyleD = isGhost ? "rgba(100, 120, 150, 0.50)" : dark;
const GohstStyleW = isGhost ? "rgba(240, 240, 245, 0.55)" : light;

    if (chess.isCheckmate()) {
        if (chess.turn() == 'b') {
            const blackKing = chess.findPiece({ type: 'k', color: 'b' });

            const style = {};

            style[blackKing] = {
                transform: "rotate(45deg)"
            }
        }

    }
    if (typeof onDrop !== 'function') {
        const chessboardOptions = {
            darkSquareStyle: {
                backgroundColor: GohstStyleD
                // backgroundColor: "#16233e85",
                // backgroundColor: "#1C2730"
            },
            darkSquareNotationStyle: {
                color: GohstStyleW
            },
            lightSquareStyle: {
                backgroundColor: GohstStyleW
                // backgroundColor: "#997E25"
            },
            lightSquareNotationStyle: {
                color: GohstStyleD
            },
            // onPieceDrop: onDrop,
            // onPieceClick: onClick,
            position: fen,
            animationDurationInMs: 150,
            // squareStyles: squareStyle,
            boardOrientation: p || 'white',

        }
        return chessboardOptions
    }

    useEffect(() => {
        if (fen) {
            updateStyle(setSquareStyle, null);
        }
    }, [fen, setSquareStyle])





    // useEffect(() => {
    //     console.log(sound);
    //     if (!isTrue(sound_effects)) {
    //         setSound(null);
    //         return ;
    //     }
    //     if (chess.isCheck() && !isPremove) {
    //         const s = new Audio(checkSound);
    //         s.play();
    //         setSound(null);
    //         return ;
    //     }
    //     if (sound === "capture") {
    //         const s = new Audio(captureSound);
    //         s.play();
    //         setSound(null);
    //     }
    //     else if (sound === "castle") {
    //         const s = new Audio(castle);
    //         s.play();
    //         setSound(null);
    //     }
    //     else if (sound === "promotion") {
    //         const s = new Audio(promotionSound);
    //         s.play();
    //         setSound(null);
    //     }
    //     if (sound === "move") {

    //             const s = new Audio(moveSound);
    //             s.play();
    //     }
    //     else {
    //         if (moves.length > 0 && moves[moves.length - 1].fen === fen) {
    //             setSound(null);
    //             return;
    //         }
    //         else {
    //             const s = new Audio(moveSound);
    //             s.play();
    //         }
    //     }
    //     setSound(null);
    // }, [fen])

    const chessboardOptions = {
        darkSquareStyle: {
            backgroundColor: GohstStyleD
            // backgroundColor: "#16233e85",
            // backgroundColor: "#1C2730"
        },
        darkSquareNotationStyle: {
            color: GohstStyleW
        },
        lightSquareStyle: {
            backgroundColor: GohstStyleW
            // backgroundColor: "#997E25"
        },
        lightSquareNotationStyle: {
            color: GohstStyleD
        },
        onPieceDrop: onDrop,
        onPieceClick: onClick,
        position: fen,
        animationDurationInMs: 150,
        squareStyles: squareStyle,
        boardOrientation: p || 'white',
        onSquareRightClick: (square, piece) => onSquareRightClick(square, piece, setSquareStyle, squareStyle),
        onSquareClick: squarClick,
        showAnimations: isTrue(animation) // I need to add this to settings !!!!!

    }
    return chessboardOptions;
}

import { Chess } from "chess.js";
import { useBoardStore } from "../../../store/boardStore";
import { usePlayer } from "../../../store/playerStore";
import { onPieceDrop } from "./boardActions";
import { updateStyle } from "./style";


function onSquareRightClick(square, piece, setSquareStyle, squareStyle) {
    const from = useBoardStore.getState().from;
    const to = useBoardStore.getState().to;
    // updateStyle(setSquareStyle);
    setSquareStyle(prev => {
        
        if (prev[square.square]) {
            if (square.square == from || square.square == to) {
                if (prev[square.square].backgroundColor == "rgba(255,238,140,.5)") {
                    return {
                        ...prev,
                        [square.square]: {
                            backgroundColor: "rgba(255, 0, 0, 0.6)",
                        }
                    }
                }
                else {
                    return {
                        ...prev,
                        [square.square]: {
                            backgroundColor: "rgba(255,238,140,.5)",
                        }
                    }
                }
            }
            else {
                const newStyle = {...prev};
                delete newStyle[square.square];
                return newStyle;
            }
        }
        else {
            return {
                ...prev,
                [square.square]: {
                    backgroundColor: "rgba(255, 0, 0, 0.6)",
                }
            }
        }
    })
}




export function boardOptions({onDrop, onClick, squareStyle, setSquareStyle, squarClick}) {
    const fen = useBoardStore(state => (state.fen));
    const isGhost = useBoardStore(state => (state.isGhost));
    const {whitePlayer} = usePlayer();
    const colore = whitePlayer.isYou === false ? "black" : "white";

    // console.log("colore is ==> " + colore + "is you => " + whitePlayer.isYou);

    const GohstStyleD = isGhost ? "rgba(147, 167, 194, 1)" : "rgba(29, 56, 111, 1)"
    const GohstStyleW = isGhost ? "white" : "rgba(255, 255, 157, 0.57)"

    const chessboardOptions = {
        darkSquareStyle: {
            backgroundColor : GohstStyleD
        },
        darkSquareNotationStyle: {
            color: GohstStyleW
        },
        lightSquareStyle: {
            backgroundColor : "white"
        },
        lightSquareNotationStyle: {
            color: '#2f406c'
        },
        onPieceDrop: onDrop,
        onPieceClick: onClick,
        position: fen,
        squareStyles: squareStyle,
        boardOrientation: colore,
        onSquareRightClick: (square, piece) => onSquareRightClick(square, piece, setSquareStyle, squareStyle),
        onSquareClick: squarClick,
        showAnimations: false
    }
    return chessboardOptions;
}
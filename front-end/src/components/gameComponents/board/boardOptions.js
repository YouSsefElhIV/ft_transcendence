
import { Chess } from "chess.js";


function onSquareRightClick(square, piece, setSquareStyle, squareStyle) {
    const style = {};
    setSquareStyle(prev => ({
        ...prev,
        [square.square]: {
            backgroundColor: "rgba(255, 0, 0, 0.6)",
            // backgroundColor: "rgba(0, 255, 252, 0.55)",
            // backgroundColor: "rgba(255, 194, 0, 0.4)",
        }
    }));
}




export function boardOptions({onDrop, onClick, fen, squareStyle, player, setSquareStyle,
    piece, setPiece, squarClick
}) {
    const chessboardOptions = {
        darkSquareStyle: {
            backgroundColor : "#2f406c"
        },
        darkSquareNotationStyle: {
            color: "white"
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
        boardOrientation: player.you,
        onSquareRightClick: (square, piece) => onSquareRightClick(square, piece, setSquareStyle, squareStyle),
        onSquareClick: squarClick,
        showAnimations: false
    }
    return chessboardOptions;
}
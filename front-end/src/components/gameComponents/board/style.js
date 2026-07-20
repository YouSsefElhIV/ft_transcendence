import { BLACK, KING, WHITE } from "chess.js";

export function updateStyle(chess, from, to, setSquareStyle, setTurn) {
    const style = {};

    style[from] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };

    style[to] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };

    if (chess.isCheck()) {
        const king =
            chess.turn() === "w"
                ? chess.findPiece({ type: KING, color: WHITE })
                : chess.findPiece({ type: KING, color: BLACK });

        style[king[0]] = {
            backgroundColor: "#A52A2A"
        };
    }

    setSquareStyle(style);
    setTurn(chess.turn());

    if (chess.isCheckmate()) {
        alert(chess.turn() === "w" ? "Black wins" : "White wins");
    }
}
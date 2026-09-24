import { BLACK, Chess, KING, WHITE } from "chess.js";
import { useBoardStore } from "../../../store/boardStore";
import { setSound } from "../../../store/soundStore";

export function updateStyle(setSquareStyle, style) {
    const newstyle = {};

    const from = useBoardStore.getState().from;
    const to = useBoardStore.getState().to;
    const board = new Chess(useBoardStore.getState().fen, {skipValidation: true});
    const isPremove = useBoardStore.getState().isPremove;
    const premoves = useBoardStore.getState().premoves;


    // if (style["b2"])
        console.log(style);

    newstyle[from] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };

    newstyle[to] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };
    if (isPremove) {
        for (let i = 0; i < premoves.length && i < premoves.length ; i++) {
            newstyle[premoves[i].to] = { backgroundColor: "rgba(255, 0, 0, 0.62)"};
            newstyle[premoves[i].from] = { backgroundColor: "rgba(255, 0, 0, 0.62)"};
        }
    }
    if (board.isCheck() && !isPremove) {
        const king =
        board.turn() === "w"
                ? board.findPiece({ type: KING, color: WHITE })
                : board.findPiece({ type: KING, color: BLACK });

        newstyle[king[0]] = {
            backgroundColor: "#A52A2A"
        };
        if (board.isCheckmate()) {
            newstyle[king[0]] = {
                transform: "rotate(90deg)",
                backgroundColor: "#A52A2A"
            }
        }
        setSound("check");
    }

    const s = {...newstyle, ...style};

    setSquareStyle(s);
    // setTurn(board.turn());
    // if (chess.turn() == "w")
    //     setTurn("w");
    // else
    //     setTurn("b");

    if (board.isCheckmate()) {
        // alert(chess.turn() === "w" ? "Black wins" : "White wins");
    }
}
import { BLACK, Chess, KING, WHITE } from "chess.js";
import { useBoardStore } from "../../../store/boardStore";

export function updateStyle(setSquareStyle) {
    const style = {};

    const from = useBoardStore.getState().from;
    const to = useBoardStore.getState().to;
    const board = new Chess(useBoardStore.getState().fen, {skipValidation: true});
    const turn =  useBoardStore.getState().turn;
    const isPremove = useBoardStore.getState().isPremove;
    // const premoveTo = useBoardStore.getState().premoveTo;
    // const premoveFrom = useBoardStore.getState().premoveFrom;
    const premoves = useBoardStore.getState().premoves;

    if (!from || !to) {
        setSquareStyle({});
        return;
    }

    style[from] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };

    style[to] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };
    if (isPremove) {
        // style[from] = {
        //     backgroundColor: "rgba(255, 0, 0, 0.62)"
        // };
        // style[to] = {
        //     backgroundColor: "rgba(255, 0, 0, 0.62)"
        // }
        for (let i = 0; i < premoves.length && i < premoves.length ; i++) {
            style[premoves[i].to] = { backgroundColor: "rgba(255, 0, 0, 0.62)"};
            style[premoves[i].from] = { backgroundColor: "rgba(255, 0, 0, 0.62)"};
        }
    }
    if (board.isCheck()) {
        const king =
        board.turn() === "w"
                ? board.findPiece({ type: KING, color: WHITE })
                : board.findPiece({ type: KING, color: BLACK });

        style[king[0]] = {
            backgroundColor: "#A52A2A"
        };
    }

    setSquareStyle(style);
    // setTurn(board.turn());
    // if (chess.turn() == "w")
    //     setTurn("w");
    // else
    //     setTurn("b");

    if (board.isCheckmate()) {
        // alert(chess.turn() === "w" ? "Black wins" : "White wins");
    }
}
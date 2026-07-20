// import { useWebsocket } from "../../../WebSocket/websocketContext";

import { Chess } from "chess.js";

export function onPieceDrop({sourceSquare, targetSquare, board, player , Websocket}) {

    const turn = board.turn();

    if (turn == "w" && player.you != "white")
        return ;
    else if (turn == "b" && player.you != "black")
        return ;


    try {
        const oldFEN = board.fen();
        console.log(player.fen);
        console.log(oldFEN);

        const move = board.move(sourceSquare + targetSquare);
        const moves = {
            oldfen: oldFEN,
            newfen: board.fen(),
            gameId: player.id,
            moveFrom: sourceSquare,
            moveTo: targetSquare,
            moveValue: sourceSquare + targetSquare,
            playerId: 1,
            san: move.san,
            uci: sourceSquare + targetSquare
        }



        Websocket.publish("/app/game/" + player.id + "/move", moves);
    } catch (error) {
        if (board.isCheck())
            console.log("CHEEEEEeEEEEEeeck");
    }
}


export function OnSquareClick({square, fen, piece, setSquareStyle}) {
    // I need to make same style for the move style !!!!!!!
    if (piece == null) {
        return false;
    }



    const board = new Chess();
    board.load(fen);

    try {
        board.move({from: piece, to: square});
        return true;
    } catch (error) {
        return false;
    }
}


export function onPieceClick({square, board, setSquareStyle, setPiece, from, to}) {
    const validMoves = board.moves({ square: square, verbose: true });
    
    console.log(from + to);

        setPiece(square);

        const style = {};
        validMoves.forEach((move) => {
            style[move.to] = {
                background:
                    "radial-gradient(circle, rgba(0,0,0,.25) 25%, transparent 26%)",
                borderRadius: "50%",
            };
        })
        style[from] = {
            backgroundColor: "rgba(255,238,140,.5)"
        };
    
        style[to] = {
            backgroundColor: "rgba(255,238,140,.5)"
        };
        // setSquareStyle(prev => ({
        //     ...prev,
        //     ...style,
        // }));
        setSquareStyle(style);
}

import { Chessboard } from "react-chessboard";
import { Chess } from 'chess.js';
import { useState } from "react";


// FEN = "r2q1rk1/pp1b1ppp/2n1pn2/3p4/2PP4/2N2NP1/PPQ1PPBP/R1B2RK1 w - - 3 10"

export default function Board({moveTo, moveFrom}) {
    const [board, SetBoard] = useState(new Chess());
    const [fen, SetFen] = useState(board.fen());
    const [squareStyle, setSquareStyle] = useState({});

    // function onSquareClick() { setSquareStyle(squareStyle);}
    function updateStyle(from, to) {
        const style = {};
        style[from] = {
            backgroundColor: "rgba(255, 238, 140, 0.5)"
        }
        style[to] = {
            // backgroundColor: "#d7a726"
            backgroundColor: "rgba(255, 238, 140, 0.5)"
        }
        if (board.inCheck()) {

        }
        setSquareStyle(style);
    }

    try {
        board.move(moveFrom + moveTo);
        SetFen(board.fen());
        updateStyle(moveFrom, moveTo);
    } catch (error) {
        
    }

    function onPieceDrop({sourceSquare,
        targetSquare,
        piece}) {

        try {
            board.move(sourceSquare + targetSquare);
            SetFen(board.fen());
            // setSquareStyle({});
            updateStyle(sourceSquare, targetSquare);
        } catch (error) {}


    }
    function onPieceClick({square, piece}) {
        console.log(square);
        console.log(piece.pieceType);

        const validMoves = board.moves({ square: square, verbose: true });
        console.log(validMoves);

        const style = {};
        validMoves.forEach((move) => {
            style[move.to] = {
                background:
                    "radial-gradient(circle, rgba(0,0,0,.25) 25%, transparent 26%)",
                borderRadius: "50%",
            };
        })
        console.log(style);
        setSquareStyle(style);

    }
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
        onPieceDrop: onPieceDrop,
        onPieceClick: onPieceClick,
        position: fen,
        squareStyles: squareStyle,
    }
    return (<Chessboard options={chessboardOptions}/>)
}
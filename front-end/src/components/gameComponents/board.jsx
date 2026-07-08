
import { Chessboard } from "react-chessboard";
import { BLACK, Chess, KING, WHITE } from 'chess.js';
import { useContext, useEffect, useRef, useState } from "react";
import {gameContext, data} from "./game";
import { Client } from "@stomp/stompjs";


// FEN = "r2q1rk1/pp1b1ppp/2n1pn2/3p4/2PP4/2N2NP1/PPQ1PPBP/R1B2RK1 w - - 3 10"

const msg = {
    fen: "",
    gameId: "",
    moveFrom: "",
    moveTo: "",
    moveValue: "",
    playerId: "",
    san: "",
    uci: ""
}

export default function Board({turn, setTurn}) {
    const [board, SetBoard] = useState(new Chess());
    const [fen, SetFen] = useState(board.fen());
    const [squareStyle, setSquareStyle] = useState({});

    const colore = useContext(gameContext);
    console.log("IIIIIIIIIIIII=====> " + colore.from + colore.to);

    useEffect(() => {
        if (colore.fen) {
            const chess = new Chess(colore.fen);
            SetBoard(chess);
            SetFen(colore.fen);
            if (colore.from && colore.to) {
                const chessnew = new Chess(colore.fen);

                // SetBoard(chessnew);
                updateStyle(chessnew, colore.from, colore.to);
                // SetFen(colore.fen);
            }
        }

    }, [colore.fen]);
    const clientRef = useRef(null);


    useEffect(() => {
        const client = new Client({
            brokerURL: "ws://localhost:8080/ws",
            reconnectDelay: 10000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,
        });
        client.onConnect = () => {
            client.subscribe("/topic/game/" + colore.id + "/move", (message) => {
                const rec = JSON.parse(message.body);

                const chessnew = new Chess(rec.newfen);

                SetBoard(chessnew);
                updateStyle(chessnew, rec.moveFrom, rec.moveTo);
                SetFen(rec.newfen);
            })
        };

        client.activate();
        clientRef.current = client;
        return () => {
            client.deactivate();
        }

    }, [colore.id])

    // function onSquareClick() { setSquareStyle(squareStyle);}
    function updateStyle(chessnew, from, to) {
        const style = {};
        style[from] = {
            backgroundColor: "rgba(255, 238, 140, 0.5)"
        }
        style[to] = {
            backgroundColor: "rgba(255, 238, 140, 0.5)"
        }
        console.log();
        console.log(chessnew.fen());
        if (chessnew.isCheck()) {
            let position;
            const turn = chessnew.turn();
            if (turn == "w") {
                position = chessnew.findPiece({type: KING, color: WHITE});
            }
            else
                position = chessnew.findPiece({type: KING, color: BLACK});

            style[position[0]] = {
                backgroundColor: "#A52A2A"
            }

        }
        
        setSquareStyle(style);
        setTurn(chessnew.turn());
        if (chessnew.isCheckmate()) {
            const turn = chessnew.turn();
            if (turn == "w")
                alert("black king win");
            else
                alert("white king win");
        }
    }

    function onPieceDrop({sourceSquare,
        targetSquare,
        piece}) {

        const turn = board.turn();

        if (turn == "w" && colore.you != "white")
            return ;
        else if (turn == "b" && colore.you != "black")
            return ;


        try {
            const oldFEN = board.fen();
            board.move(sourceSquare + targetSquare);
            const moves = {
                oldfen: oldFEN,
                newfen: board.fen(),
                gameId: colore.id,
                moveFrom: sourceSquare,
                moveTo: targetSquare,
                moveValue: sourceSquare + targetSquare,
                playerId: 1,
                san: "",
                uci: sourceSquare + targetSquare
            }
            if (clientRef.current && clientRef.current.connected) {
                clientRef.current.publish({
                    destination: "/app/game/" + colore.id + "/move",
                    body: JSON.stringify(moves)
                })
            }
            
            // updateStyle(sourceSquare, targetSquare);

            // SetFen(board.fen());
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
        boardOrientation: colore.you
    }
    return (<Chessboard options={chessboardOptions}/>)
}
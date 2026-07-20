
import { Chessboard } from "react-chessboard";
import { BLACK, Chess, KING, WHITE } from 'chess.js';
import { useContext, useEffect, useRef, useState } from "react";
import {gameContext, data} from "./../game";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { onPieceDrop, onPieceClick, OnSquareClick } from "./boardActions";
import { useWebsocketHook, useBoard } from "./hookes";
import { boardOptions } from "./boardOptions";


export default function Board({turn, setTurn, setPlayer, setBtime, setWtime}) {
    const [board, SetBoard] = useState(new Chess());
    const [fen, SetFen] = useState(board.fen());
    const [squareStyle, setSquareStyle] = useState({})
    const { Websocket, connect } = useWebsocket();

    const [piece, setPiece] = useState(null);

    const { player } = useContext(gameContext);

    
    useBoard({player, SetBoard, SetFen, setSquareStyle, setTurn});

    useWebsocketHook({connect, player,
        Websocket, SetBoard, setSquareStyle,
        setTurn, setPlayer, setWtime, setBtime, board,
        SetFen
    });
    
    function onDrop(args) {
        return onPieceDrop({...args, board, player, Websocket});
    }
    function onClick(args) {
        const from = player.from;
        const to = player.to;
        return onPieceClick({...args, board, setSquareStyle, setPiece, from, to});
    }

    function squarClick(args) {
        if (OnSquareClick({...args, fen, piece})) {
            // setSquareStyle({});
            const style = {
                [args.square]: [],
            };
            
            // setSquareStyle(prev => ({
            //     ...prev,
            //     ...style
            // }))


            setSquareStyle({});

            setPiece(null);
            onPieceDrop({sourceSquare: piece, targetSquare: args.square, board, player, Websocket});
        }
        else {

            let isExist = false;

            for (const key of Object.keys(squareStyle)) {
                if (key == args.square)
                    isExist = true;
            }
            if (isExist) {
                setSquareStyle(prev => {
                    const next = {...prev};
                    delete next[args.square];
                    return next;
                });
            }
        }
    }

    return (<Chessboard options={boardOptions({onDrop, onClick, fen, squareStyle, player, setSquareStyle
        , piece, setPiece, squarClick
    })}/>)
}
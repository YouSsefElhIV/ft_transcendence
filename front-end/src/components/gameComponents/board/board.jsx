
import { Chessboard } from "react-chessboard";
import { BLACK, Chess, KING, WHITE } from 'chess.js';
import { useContext, useEffect, useRef, useState } from "react";
import { gameContext, data } from "./../game";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { onPieceDrop, onPieceClick, OnSquareClick } from "./boardActions";
import { useWebsocketHook, useBoard } from "./hookes";
import { boardOptions } from "./boardOptions";

import { useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";


function PromotionMenu({ onSelect }) {
    const pieces = [
        { value: "q", name: "Queen", symbol: "♕" },
        { value: "r", name: "Rook", symbol: "♖" },
        { value: "b", name: "Bishop", symbol: "♗" },
        { value: "n", name: "Knight", symbol: "♘" }
    ];

    // return (
    //     <div className="fixed flex justify-center items-center">
    //         <div className="bg-slate-300 p-5 border-spacing-5">
    //             <h3>Promote pawn</h3>

    //             <div className="flex gap-3">
    //                 {pieces.map(piece => (
    //                     <button
    //                         key={piece.value}
    //                         onClick={() => onSelect(piece.value)}
    //                     >
    //                         <span className="piece">
    //                             {piece.symbol}
    //                         </span>

    //                         <span>
    //                             {piece.name}
    //                         </span>
    //                     </button>
    //                 ))}
    //             </div>
    //         </div>
    //     </div>
    // );
    return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-fit rounded-xl bg-slate-100 p-5 shadow-2xl">
            <h3 className="mb-4 text-center text-lg font-semibold text-slate-800">
                Promote pawn
            </h3>

            <div className="flex gap-3">
                {pieces.map(piece => (
                    <button
                        key={piece.value}
                        onClick={() => onSelect(piece.value)}
                        className="
                            flex h-24 w-20
                            flex-col items-center justify-center
                            rounded-lg
                            bg-white
                            text-slate-800
                            shadow-md
                            transition
                            hover:-translate-y-1
                            hover:bg-slate-200
                            hover:shadow-lg
                            active:translate-y-0
                            focus:outline-none
                            focus:ring-2
                            focus:ring-slate-500
                        "
                    >
                        <span className="text-5xl leading-none">
                            {piece.symbol}
                        </span>

                        <span className="mt-2 text-xs font-medium">
                            {piece.name}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    </div>
);
}


export default function Board() {
    const [squareStyle, setSquareStyle] = useState({})
    const { Websocket } = useWebsocket();

    const [piece, setPiece] = useState(null);
    const [promotionPiece, setPromotionPiece] = useState(null);

    const fen = useBoardStore.getState().fen;
    const chess = new Chess(fen);
    const id = useGameStore.getState().id;


    useBoard({ setSquareStyle });

    useWebsocketHook({ setSquareStyle });


    function onDrop(args) {
        const promotion = onPieceDrop({ ...args, Websocket });

        if (promotion) {
            setPromotionPiece(promotion);
        }
        return true;
    }
    function onClick(args) {
        // const from = useBoardStore.getState().from;
        // const to = useBoardStore.getState().to;
        return onPieceClick({ ...args, setSquareStyle, setPiece, piece });
    }

    function squarClick(args) {
        if (OnSquareClick({ ...args, piece, setSquareStyle, setPiece })) {

            setSquareStyle({});

            setPiece(null);
            onPieceDrop({ sourceSquare: piece, targetSquare: args.square, Websocket });
        }
        else {
            let isExist = false;

            for (const key of Object.keys(squareStyle)) {
                if (key == args.square)
                    isExist = true;
            }
            if (isExist) {
                setSquareStyle(prev => {
                    const next = { ...prev };
                    delete next[args.square];
                    return next;
                });
            }
            onPieceClick({ ...args, setSquareStyle, setPiece });
        }
    }

    function handlePromotion(piece) {
        if (!promotionPiece)
            return ;
        try {
        const {from, to} = promotionPiece;
        const move = chess.move({
            from,
            to,
            promotion: piece
        });
        const moves = {
            oldfen: fen,
            newfen: chess.fen(),
            gameId: id,
            moveFrom: from,
            moveTo: to,
            moveValue: from + to + piece,
            playerId: 1,
            san: move.san,
            uci: from + to + piece,
            promotion: piece
        }
        Websocket.publish("/app/game/" + id + "/move", moves);
        setPromotionPiece(null);
        }
    catch (e) {
        console.log(e);
    }
    }

    return (
        <>
            {promotionPiece && (
                <PromotionMenu
                    onSelect={handlePromotion}
                />
            )}
            <Chessboard options={boardOptions({ onDrop, onClick, squareStyle, setSquareStyle, squarClick })} />
        </>
    )
}
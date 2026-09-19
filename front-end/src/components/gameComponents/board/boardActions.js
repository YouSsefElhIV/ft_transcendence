// import { useWebsocket } from "../../../WebSocket/websocketContext";

import { Chess } from "chess.js";
import { usePlayer } from "../../../store/playerStore";
import { useGameStore } from "../../../store/gameStore";
import { useBoardStore, setBoard, setPremove, addPremove } from "../../../store/boardStore";
import { updateStyle } from "./style";
import { useState } from "react";

export function onPieceDrop({sourceSquare, targetSquare, Websocket}) {
    const {whitePlayer, blackPlayer} = usePlayer.getState();

    const id = useGameStore.getState().id;
    const fen = useBoardStore.getState().fen;
    const turn = new Chess(useBoardStore.getState().fen, {skipValidation: true}).turn();;
    let isGhost = useBoardStore.getState().isGhost;


    // ---------[ Piece promotion logic ]---------
    // const [promotion, setPromotion] = useState(null);
    const chess = new Chess(fen, {skipValidation: true});
    const moves = chess.moves({
        square: sourceSquare
    })
    //////////////
    const promotionMove = moves.find(move =>
        move.startsWith(`${targetSquare}=`) || move.at(-2) === '='
            && (targetSquare[1] === '8' && whitePlayer.isYou) || (targetSquare[1]  === '1' && blackPlayer.isYou)
    );
    console.log(promotionMove);
    if (promotionMove) {
        return({
            from: sourceSquare,
            to: targetSquare
        });
    }

    // ----------[ End piece promotion logic ]-------------


    // ----------[ Start premoves logic ]---------------

    const board = new Chess(fen, {skipValidation: true});

    const color = board.get(sourceSquare).color;
    if (turn == "w" && blackPlayer.isYou) {
        if (color == "b" && !isGhost && sourceSquare != targetSquare) {
            try {
                const piec = board.remove(sourceSquare);
                if (piec) {
                    console.log(targetSquare);
                    // if ()

                    console.log("the piece type is => " + piec.type);
                    if ((targetSquare[1] === '8' || targetSquare[1] === '1') && (piec.type === 'p' || piec.type === 'P')) {

                        setPremove(true);
                        return({
                            from: sourceSquare,
                            to: targetSquare
                        });
                    }
                    else
                        board.put({type: piec.type, color: piec.color}, targetSquare);
                    console.log("New fen is =>");
                    console.log(board.fen());
                    const premove = {
                        fen: board.fen(),
                        from: sourceSquare,
                        to: targetSquare
                    }
                    addPremove(premove);
                    setBoard({
                        fen: board.fen(),
                        from: sourceSquare,
                        to: targetSquare,
                        isPremove: true,
                    })
                }
            } catch {

            }
        }
        else
            isGhost = true;
    }
    else if (turn == "b" && whitePlayer.isYou) {
        if (color == "w" && !isGhost && sourceSquare != targetSquare) {
            try {
                console.log(board.fen());
                const piec = board.remove(sourceSquare);
                if (piec) {

                    console.log("the piece type is => " + piec.type);
                    if ((targetSquare[1] === '8' || targetSquare[1] === '1') && (piec.type === 'p' || piec.type === 'P')) {
                        setPremove(true);

                        return({
                            from: sourceSquare,
                            to: targetSquare
                        });
                    }
                    else
                        board.put({type: piec.type, color: piec.color}, targetSquare);
                    console.log(board.fen());
                    const premove = {
                        fen: board.fen(),
                        from: sourceSquare,
                        to: targetSquare
                    }
                    addPremove(premove);
                    setBoard({
                        fen: board.fen(),
                        from: sourceSquare,
                        to: targetSquare,
                        isPremove: true,
                    })
                }
            } catch {

            }
        }
        else
            isGhost = true;
    }

    // ----------------[ End premove logic ]----------------


    try {
        if (whitePlayer.isYou || blackPlayer.isYou) {
            const oldFEN = fen;

            const move = board.move(sourceSquare + targetSquare);
            if (isGhost) {
                setBoard({
                    fen: board.fen(),
                    from: sourceSquare,
                    to: targetSquare,
                    isGhost: true,
                });
            }
            else {
                const moves = {
                    oldfen: oldFEN,
                    newfen: board.fen(),
                    gameId: id,
                    moveFrom: sourceSquare,
                    moveTo: targetSquare,
                    moveValue: sourceSquare + targetSquare,
                    playerId: 1,
                    san: move.san,
                    uci: sourceSquare + targetSquare
                }
                Websocket.publish("/app/game/" + id + "/move", moves);
            }
        }
    } catch (error) {
        if (board.isCheck())
            console.log("CHEEEEEeEEEEEeeck");
    }
}


export function OnSquareClick({square, piece, setSquareStyle, setPiece}) {
    
    // I need to make same style for the move style !!!!!!!



    const fen = useBoardStore.getState().fen;
    if (piece == null) {
        return false;
    }
    updateStyle(setSquareStyle);
    const board = new Chess(fen, {skipValidation: true});

    try {
        board.move({from: piece, to: square});
        return true;
    } catch (error) {
        setPiece(null);
        return false;
    }
}


export function onPieceClick({square, setSquareStyle, setPiece, piece}) {
    if (!piece || !piece.pieceType[0])
        return;

    const isWhite = usePlayer.getState().whitePlayer.isYou;

    const board = new Chess(useBoardStore.getState().fen, {skipValidation: true});
    // const turn = useBoardStore.getState().turn;


    // if (board.turn() === "b" && usePlayer.getState().whitePlayer.isYou){
    //     // add logic for primove here!!!!
    //     return ;
    // }
    // else if (board.turn() === "w" && usePlayer.getState().blackPlayer.isYou)
    //     return ;


    // if (piece || piece == null) {
    //     setSquareStyle({});
    //     setPiece(null);
    //     return ;
    // }

    // console.log(piece.pieceType);
    // if (board.get(square) && piece) {
    //     const sqPiec = board.get(square);
    //     if (sqPiec.color === "b") {
    //         const char = sqPiec.color + sqPiec.type.toUpperCase(sqPiec.type);
    //         if (piece.pieceType == char) {
    //             setPiece(null);
    //             updateStyle(setSquareStyle);
    //             return ;
    //         }
    //     }
    // }
    if (!isWhite && piece.pieceType[0] === 'w' || isWhite && piece.pieceType[0] === 'b') {
        // setPiece(null);
        return;
    }
    const validMoves = board.moves({ square: square, verbose: true});

    const from = useBoardStore.getState().from;
    const to = useBoardStore.getState().to;
    

    
    // if (!board.get(square)) {
    //     return;
    // }
    setPiece(square);

    const style = {};
    validMoves.forEach((move) => {
        if (board.get(move.to)) {
            style[move.to] = {
                // borderRadius: "50%",
                // background: "transparent",
                // border: "4px solid #2ecc71",
                animation: "scared-shiver 0.9s infinite ease-in-out",
            }
        }
        else {
            style[move.to] = {
                background:
                    "radial-gradient(circle, rgba(0,0,0,.50) 25%, transparent 26%)",
                borderRadius: "50%",
            };
        }
    })
    style[from] = {
        backgroundColor: "rgba(255,238,140,.5)"
    };

    if (validMoves.some((move) => move.to === to)) {
        style[to] = {
            backgroundColor: "rgba(255,238,140,.5)",
            borderRadius: "50%",
            border: "4px solid #2ecc71",
            animation: "tremble 0.4s infinite ease-in-out",
        };
    }
    else {
        style[to] = {
            backgroundColor: "rgba(255,238,140,.5)"
        };
    }
    style[square] = {
        backgroundColor: "rgba(250,0,0,.5)"
    }
    setSquareStyle(style);
}
// import { useWebsocket } from "../../../WebSocket/websocketContext";

import { Chess, QUEEN } from "chess.js";
import { usePlayer } from "../../../store/playerStore";
import { useGameStore } from "../../../store/gameStore";
import { useBoardStore, setBoard, setPremove, addPremove } from "../../../store/boardStore";
import { updateStyle } from "./style";
import { useState } from "react";
import { isTrue, useGameSettingStore } from "../../../store/gameSettingStore";

import { setSound, useSoundStore } from "../../../store/soundStore";



// -------------------------------[ sounds ]------------------------------------

import errorSound from "../../../assets/sounds/error.mp3"

// -------------------------------[ endSounds ]---------------------------------


export function onPieceDrop({ sourceSquare, targetSquare, Websocket }) {
    const { whitePlayer, blackPlayer } = usePlayer.getState();

    const id = useGameStore.getState().id;
    const fen = useBoardStore.getState().fen;
    const turn = new Chess(useBoardStore.getState().fen, { skipValidation: true }).turn();;
    let isGhost = useBoardStore.getState().isGhost;
    const premove = useGameSettingStore.getState().premove;
    const sound = useSoundStore.getState().sound;
    const sound_effects = useGameSettingStore.getState().sound_effects;
    const allPremvoes = useBoardStore.getState().premoves;
    const GameStatus = useGameStore.getState().status;


    // ---------[ Piece promotion logic ]---------
    // const [promotion, setPromotion] = useState(null);
    const chess = new Chess(fen, { skipValidation: true });
    const moves = chess.moves({
        square: sourceSquare
    })


    if (chess.get(sourceSquare) && chess.get(sourceSquare).type === 'p') {
        //////////////
        const promotionMove = moves.find(move =>
            move.startsWith(`${targetSquare}=`) || move.at(-2) === '='
            && (targetSquare[1] === '8' && whitePlayer.isYou) || (targetSquare[1] === '1' && blackPlayer.isYou)
        );
        if (promotionMove) {
            return ({
                from: sourceSquare,
                to: targetSquare
            });
        }
    }

    // ----------[ End piece promotion logic ]-------------


    // ----------[ Start premoves logic ]---------------
    const board = new Chess(fen, { skipValidation: true });

    if (premove === true || premove === 'true' && GameStatus === "PLAYING") {

        const color = board.get(sourceSquare).color;
        if (turn == "w" && blackPlayer.isYou) {
            if (color == "b" && !isGhost && sourceSquare != targetSquare) {
                try {

                    const kingSquare = board.findPiece({ type: 'k', color: 'w' })[0];
                    board.remove(kingSquare);
                    board.setTurn('b');
                    board.put({ type: 'k', color: 'w' }, kingSquare);

                    if (board.get(targetSquare)) {
                        board.remove(targetSquare);
                        // board.put({ type: 'p', color: 'w' })
                    }

                    if (board.get(sourceSquare).type === 'p' && board.get(sourceSquare).color === 'b') {
                        if (targetSquare[0] !== sourceSquare[0])
                            board.put({ type: 'b', color: 'w' }, targetSquare);
                    }
                    const oldPiece = board.get(sourceSquare);

                    if (oldPiece.type === 'k') {
                        const kingCastle = board.getCastlingRights('b').k;
                        const queenCastle = board.getCastlingRights('b').q;
                        board.clear();
                        board.put(oldPiece, sourceSquare);
                        board.put({ type: 'r', color: 'b' }, 'h8');
                        board.put({ type: 'r', color: 'b' }, 'a8');
                        board.setCastlingRights('b', { k: kingCastle, q: queenCastle })
                        board.setTurn('b');
                    }
                    else if (oldPiece.type !== 'p') {
                        board.clear();
                        board.put(oldPiece, sourceSquare);
                        board.setTurn('b');
                    }
                    else if (oldPiece.type === 'p') {
                        board.clear();
                        board.put({ type: 'p', color: 'b' }, sourceSquare);
                        board.setTurn('b');
                    }


                    const moves = board.move({ from: sourceSquare, to: targetSquare, promotion: QUEEN });
                    if (moves) {

                        board.load(fen, { skipValidation: true });
                        board.remove(sourceSquare);
                        board.put(oldPiece, targetSquare);
                        if (moves.isCapture() && !sound) {
                            setSound("capture");
                        }

                        if (moves.isKingsideCastle() || moves.isQueensideCastle() && !sound) {
                            setSound("castle");
                            if (moves.isKingsideCastle()) {
                                board.remove('h8');
                                board.put({ color: 'b', type: 'r' }, 'f8')
                            }
                            else {
                                board.remove('a8');
                                board.put({ type: 'r', color: 'b' }, 'd8');
                            }
                        }

                        if ((targetSquare[1] === '8' || targetSquare[1] === '1') && (moves.piece === 'p')) {

                            setPremove(true);
                            return ({
                                from: sourceSquare,
                                to: targetSquare
                            });
                        }
                        // else
                        //     board.put({ type: piec.type, color: piec.color }, targetSquare);
                      
                        const premove = {
                            fen: board.fen(),
                            from: sourceSquare,
                            to: targetSquare
                        }
                        addPremove(premove);
                        setBoard({
                            fen: board.fen(),
                            isPremove: true,
                        })
                    }
                } catch (e) {
                    if (isTrue(sound_effects)) {
                        const sound = new Audio(errorSound);
                        sound.play();
                    }
                }
            }
            else
                isGhost = true;

            return;
        }
        else if (turn == "b" && whitePlayer.isYou) {
            if (color == "w" && !isGhost && sourceSquare != targetSquare) {
                try {

                    const kingSquare = board.findPiece({ type: 'k', color: 'b' })[0];
                    board.remove(kingSquare);
                    board.setTurn('w');
                    board.put({ type: 'k', color: 'b' }, kingSquare);

                    if (board.get(targetSquare)) {
                        board.remove(targetSquare);
                    }
                    if (board.get(sourceSquare).type === 'p' && board.get(sourceSquare).color === 'w') {
                        if (targetSquare[0] !== sourceSquare[0])
                            board.put({ type: 'b', color: 'b' }, targetSquare);
                    }

                    const oldPiece = board.get(sourceSquare);

                    if (oldPiece.type === 'k') {
                        const kingCastle = board.getCastlingRights('w').k;
                        const queenCastle = board.getCastlingRights('w').q;
                        board.clear();
                        board.put(oldPiece, sourceSquare);
                        board.put({ type: 'r', color: 'w' }, 'h1');
                        board.put({ type: 'r', color: 'w' }, 'a1');
                        board.setCastlingRights('w', { k: kingCastle, q: queenCastle })
                    }
                    else if (oldPiece.type !== 'p') {
                        board.clear();
                        board.put(oldPiece, sourceSquare);
                    }

                    const moves = board.move({ from: sourceSquare, to: targetSquare, promotion: QUEEN });
                    if (moves) {
                        board.load(fen, { skipValidation: true });
                        board.remove(sourceSquare);
                        board.put(oldPiece, targetSquare);
                        if (moves.isCapture() || moves.isEnPassant() && !sound) {
                            setSound("capture");
                        }

                        if (moves.isKingsideCastle() || moves.isQueensideCastle() && !sound) {
                            setSound("castle");
                            if (moves.isKingsideCastle()) {
                                board.remove('h1');
                                board.put({ color: 'w', type: 'r' }, 'f1')
                            }
                            else {
                                board.remove('a1');
                                board.put({ type: 'r', color: 'w' }, 'd1');
                            }
                        }


                        if ((targetSquare[1] === '8' || targetSquare[1] === '1') && (moves.piece === 'p')) {
                            setPremove(true);

                            return ({
                                from: sourceSquare,
                                to: targetSquare
                            });
                        }
                        // else
                        //     board.put({ type: piec.type, color: piec.color }, targetSquare);
                        const premove = {
                            fen: board.fen(),
                            from: sourceSquare,
                            to: targetSquare
                        }
                        addPremove(premove);
                        setBoard({
                            fen: board.fen(),
                            isPremove: true,
                        })
                    }
                } catch (e) {
                    if (isTrue(sound_effects)) {
                        const sound = new Audio(errorSound);
                        sound.play();
                    }
                    console.log(e)
                }
            }
            else
                isGhost = true;
            return;
        }
    }

    // ----------------[ End premove logic ]----------------


    try {
        // console.log(allPremvoes.length)
        // if (allPremvoes.length > 0)
        //     return ;
        // if (whitePlayer.isYou || blackPlayer.isYou) {
            const oldFEN = fen;

            // if (board.get(targetSquare).)

            const move = board.move(sourceSquare + targetSquare);

            if (isGhost || GameStatus === "FINISHED" || GameStatus === "DRAW") {
                setBoard({
                    fen: board.fen(),
                    from: sourceSquare,
                    to: targetSquare,
                    isGhost: true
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
        // }
    } catch (error) {
        if (board.isCheck()) {
            setSound("check");
            console.log("CHEEEK");
            return;
        }
        if (isTrue(sound_effects)) {
            const sound = new Audio(errorSound);
            sound.play();
        }

        console.log(error);
    }
}


export function OnSquareClick({ square, piece, setSquareStyle, setPiece }) {

    // I need to make same style for the move style !!!!!!!
    const sound_effects = useGameSettingStore.getState().sound_effects;


    const fen = useBoardStore.getState().fen;
    if (piece == null) {
        return false;
    }
    updateStyle(setSquareStyle, null);
    const board = new Chess(fen, { skipValidation: true });

    // console.log(board.turn());
    if (board.get(piece) && board.get(piece).color === 'w') {
        const kingSquare = board.findPiece({ type: 'k', color: 'b' });
        board.remove(kingSquare);
        board.setTurn('w');
        board.put({ type: 'k', color: 'b' }, kingSquare);
    }
    else if (board.get(piece) && board.get(piece).color === 'b') {
        const kingSquare = board.findPiece({ type: 'k', color: 'w' });
        board.remove(kingSquare);
        board.setTurn('b');
        board.put({ type: 'k', color: 'w' }, kingSquare);
    }

    try {
        const moves = board.moves({
            square: piece
        })

        return { from: piece, to: square };
    } catch (error) {
        setPiece(null);

        if (isTrue(sound_effects)) {
            const sound = new Audio(errorSound);
            sound.play();
        }
        console.log(error)
        return null;
    }
}


export function onPieceClick({ square, setSquareStyle, setPiece, piece }) {

    const legalMoves = useGameSettingStore.getState().legalMoves;
    const fen = useBoardStore.getState().fen;
    const style = {};

    if (!piece || !piece.pieceType) {
        updateStyle(setSquareStyle);
        return;
    }
    if (!isTrue(legalMoves)) {

        style[square] = {
            backgroundColor: "rgba(250,0,0,.5)"
        }

        updateStyle(setSquareStyle, style);
        return;
    }


    const isWhite = usePlayer.getState().whitePlayer.isYou;

    const board = new Chess(fen, { skipValidation: true });


    // if (board.turn() === 'w' && piece.pieceType[0] === 'b' || board.turn() === 'b' && piece.pieceType[0] === 'w') {
    //     // setPiece(null);
    //     return;
    // }


    let validMoves = board.moves({ square: square, verbose: true });
    if (validMoves.length <= 0) {
        if (board.turn() === 'b') {
            const kingSquare = board.findPiece({ type: 'k', color: 'b' });
            board.remove(kingSquare);
            board.setTurn('w');
            board.put({ type: 'k', color: 'b' }, kingSquare);
            if (piece.pieceType === 'wP') {
                board.clear();
                board.put({ type: 'p', color: 'w' }, square);
                const nextChar = String.fromCharCode(square[0].charCodeAt(0) + 1);
                const prevChar = String.fromCharCode(square[0].charCodeAt(0) - 1);
                const squareOne = nextChar + (parseInt(square[1]) + 1);
                const squareTwo = prevChar + (parseInt(square[1]) + 1);
                // const beforSquare = square[0] + (parseInt(square[1]) + 1);
                // board.remove(beforSquare);
                if (board.get(squareTwo) && board.get(squareTwo).color === 'w') {
                    board.put({ type: 'p', color: 'b' }, squareTwo);
                }
                if (board.get(squareOne) && board.get(squareOne).color === 'w')
                    board.put({ type: 'p', color: 'b' }, squareOne);
                style[squareOne] = {
                    background:
                        "radial-gradient(circle, rgba(0,0,0,.50) 25%, transparent 26%)",
                    borderRadius: "50%",
                }
                style[squareTwo] = {
                    background:
                        "radial-gradient(circle, rgba(0,0,0,.50) 25%, transparent 26%)",
                    borderRadius: "50%",
                }
                // }
            }
            else {
                const oldPiece = board.get(square);
                const kingCastle = board.getCastlingRights('w').k;
                const queenCastle = board.getCastlingRights('w').q;
                board.clear();
                board.put(oldPiece, square);
                board.put({ type: 'r', color: 'w' }, 'a1');
                board.put({ type: 'r', color: 'w' }, 'h1');
                board.setCastlingRights('w', { k: kingCastle, q: queenCastle });
            }
        }
        else {
            const kingSquare = board.findPiece({ type: 'k', color: 'w' });
            board.remove(kingSquare);
            board.setTurn('b');
            board.put({ type: 'k', color: 'w' }, kingSquare);
            if (piece.pieceType === 'bP') {
                board.clear();
                board.put({ type: 'p', color: 'b' }, square);
                board.setTurn('b');
                const nextChar = String.fromCharCode(square[0].charCodeAt(0) + 1);
                const prevChar = String.fromCharCode(square[0].charCodeAt(0) - 1);
                const squareOne = nextChar + (parseInt(square[1]) - 1);
                const squareTwo = prevChar + (parseInt(square[1]) - 1);
                // const beforSquare = square[0] + (parseInt(square[1]) - 1);
                // board.remove(beforSquare);
                if (board.get(squareTwo) && board.get(squareTwo).color === 'b') {
                    board.put({ type: 'p', color: 'w' }, squareTwo);
                }
                if (board.get(squareOne) && board.get(squareOne).color === 'b')
                    board.put({ type: 'p', color: 'w' }, squareOne);
                style[squareOne] = {
                    background:
                        "radial-gradient(circle, rgba(0,0,0,.50) 25%, transparent 26%)",
                    borderRadius: "50%",
                }
                style[squareTwo] = {
                    background:
                        "radial-gradient(circle, rgba(0,0,0,.50) 25%, transparent 26%)",
                    borderRadius: "50%",
                }
                // }
            }
            else {
                const oldPiece = board.get(square);
                const kingCastle = board.getCastlingRights('b').k;
                const queenCastle = board.getCastlingRights('b').q;
                board.clear();
                board.put(oldPiece, square);
                board.put({ type: 'r', color: 'b' }, 'a8');
                board.put({ type: 'r', color: 'b' }, 'h8');
                board.setCastlingRights('b', { k: kingCastle, q: queenCastle });
                board.setTurn('b');
            }
        }
        try {
            validMoves = board.moves({ square: square, verbose: true });
            console.log(board.fen());
            console.log(board.ascii());
            console.log(validMoves);
        } catch (e) {
            console.log(e);
        }
    }
    board.load(fen, { skipValidation: true });

    const from = useBoardStore.getState().from;
    const to = useBoardStore.getState().to;



    // if (!board.get(square)) {
    //     return;
    // }
    setPiece(square);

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
    // style[from] = {
    //     backgroundColor: "rgba(255,238,140,.5)"
    // };

    if (validMoves.some((move) => move.to === to)) {
        // style[to] = {
        //     backgroundColor: "rgba(255,238,140,.5)",
        //     borderRadius: "50%",
        //     border: "4px solid #2ecc71",
        //     animation: "tremble 0.4s infinite ease-in-out",
        // };
    }
    else {
        // style[to] = {
        //     backgroundColor: "rgba(255,238,140,.5)"
        // };
    }
    style[square] = {
        backgroundColor: "rgba(250,0,0,.5)"
    }
    updateStyle(setSquareStyle, style);
}
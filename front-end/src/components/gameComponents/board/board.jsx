
import { Chessboard } from "react-chessboard";
import { Chess } from 'chess.js';
import { useEffect, useRef, useState } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { onPieceDrop, onPieceClick, OnSquareClick } from "./boardActions";
import { useWebsocketHook } from "./hookes";
import { boardOptions } from "./boardOptions";

import { useBoardStore, setBoard, addPremove } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { X } from "lucide-react";
import { usePlayer } from "../../../store/playerStore";

import { isTrue, setSqureStyle, useGameSettingStore } from "../../../store/gameSettingStore";
import { play } from "../../../utils/audio";
import { RandomUpdateStyle } from "./style";
import api from "../../AuthComponents/axiosInstance";
import { toast } from "sonner";

function PromotionMenu({ onSelect }) {

    const auto_Queen = useGameSettingStore(state => state.auto_Queen);

    if (isTrue(auto_Queen)) {
        onSelect('q');
        return <></>;
    }

    const pieces = [
        { value: "q", name: "Queen", symbol: "♕" },
        { value: "r", name: "Rook", symbol: "♖" },
        { value: "b", name: "Bishop", symbol: "♗" },
        { value: "n", name: "Knight", symbol: "♘" }
    ];

    return (
        <div className=" fixed inset-0 z-50 grid items-center justify-center bg-black/50">
            <div className="rounded-xl bg-[#10182B] text-white border-[3px] border-[#997E25] w-32 md:w-fit">
                <button className="h-fit w-fit rounded-md bottom-8 mt-3 ml-3 hover:bg-red-500" onClick={() => onSelect()}><X /></button>
                <h3 className=" text-center text-lg font-semibold hidden">
                    Promote pawn
                </h3>

                <div className="grid gap-3 p-5 md:flex">
                    {pieces.map(piece => (
                        <button
                            key={piece.value}
                            onClick={() => onSelect(piece.value)}
                            className="
                            flex h-24 w-20 text-sm md:text-6xl
                            flex-col items-center justify-center
                            rounded-lg
                            bg-[#997E25]
                            text-white
                            shadow-md
                            transition
                            hover:-translate-y-1
                            hover:bg-black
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

    const fen = useBoardStore(state => state.fen);
    const chess = new Chess(fen, { skipValidation: true });
    const id = useGameStore(state => state.id);
    const ghost = useBoardStore(state => state.isGhost);
    const isPremove = useBoardStore(state => state.isPremove);
    const isWhite = usePlayer(state => state.whitePlayer.isYou);
    const gameType = useGameStore(state => state.gameType);
    const sound_effects = useGameSettingStore(state => state.sound_effects);

    useWebsocketHook({ setSquareStyle });

    function onDrop(args) {
        const promotion = onPieceDrop({ ...args, Websocket });

        if (promotion) {
            setPromotionPiece(promotion);
        }
        return true;
    }
    function onClick(args) {
        return onPieceClick({ ...args, setSquareStyle, setPiece, piece });
    }

    function squarClick(args) {
        if (OnSquareClick({ ...args, piece, setSquareStyle, setPiece })) {

            setPiece(null);
            const promotion = onPieceDrop({ sourceSquare: piece, targetSquare: args.square, Websocket });
            if (promotion) {
                setPromotionPiece(promotion);
            }
        }
        else {
            onPieceClick({ ...args, setSquareStyle, setPiece });
        }
    }

    function handlePromotion(piece) {
        if (!promotionPiece)
            return;
        if (!piece) {
            if (isPremove && !useBoardStore.getState().premoves.length)
                setPromotionPiece(null);
            return;
        }
        const { from, to } = promotionPiece;


        if (isPremove) {
            try {
                chess.remove(from);
                chess.put({ type: piece, color: isWhite ? 'w' : 'b' }, to);

                if (isTrue(sound_effects))
                    play("promotion");
                setBoard({
                    fen: chess?.fen(),
                    from: from,
                    to: to,
                    isPremove: true
                })
            } catch (e) {
                if (isTrue(sound_effects))
                    play("error");
            }
            const premove = {
                from: from,
                to: to,
                Promotion: piece
            }
            addPremove(premove);
            setPromotionPiece(null);
            return;
        }
        try {

            const move = chess.move({
                from,
                to,
                promotion: piece
            });
            if (isTrue(sound_effects))
                play("promotion");
            if (ghost) {
                setBoard({
                    fen: chess?.fen(),
                    from: from,
                    to: to,
                    isGhost: true
                });
            }
            else {
                const moves = {
                    oldfen: fen,
                    newfen: chess?.fen(),
                    gameId: id,
                    moveFrom: from,
                    moveTo: to,
                    moveValue: from + to + piece,
                    playerId: 1,
                    san: move.san,
                    uci: from + to + piece,
                    promotion: piece
                }
                Websocket.publish("/app/game/" + gameType + "/" + id + "/move", moves);
            }
            setPromotionPiece(null);
        }
        catch (e) {
            if (isTrue(sound_effects))
                play("error");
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

export function RandomBoard({ id, type }) {
    const [squareStyle, setSquareStyle] = useState({})
    const { Websocket, connect, session } = useWebsocket();
    const [fen, setFen] = useState("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    const board = new Chess();
    const boardContainerRef = useRef(null);
    const [boardReady, setBoardReady] = useState(false);
    const dark = useGameSettingStore(state => state.dark);
    const light = useGameSettingStore(state => state.light);

    useEffect(() => {
        const container = boardContainerRef.current;

        if (!container) return;

        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;

            setBoardReady(width > 0 && height > 0);
        });

        observer.observe(container);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const settings = async () => {
            try {
                const res = await api.get("/v1/game/setting");
                const data = res.data;
                const theme = Number(data?.theme);
                if (theme === 1) {
                    setSqureStyle("#4B5A78", "#E8EBF0");
                } else if (theme === 2) {
                    setSqureStyle("#769656", "#EEEED2");
                } else if (theme === 3) {
                    setSqureStyle("#B7C0D8", "#E8EDF9");
                } else if (theme === 4) {
                    setSqureStyle("#B8734C", "#EAD5B7");
                } else if (theme === 5) {
                    setSqureStyle("#583E26", "#DDB88C")
                } else {
                    setSqureStyle("#4B5A78", "#E8EBF0");
                }
            } catch (e) {
                toast.error(e.message);
            }
        }
        settings();
    }, [])


    useEffect(() => {
        if (!connect || !id || !type)
            return;
        const sub = Websocket.subscribe(`/topic/game/${type}/${id}/move`,
            (msg) => {
                const body = JSON.parse(msg.body);
                setFen(body?.newfen);
                RandomUpdateStyle(setSquareStyle, squareStyle, body.newfen, body.moveFrom, body.moveTo);
            }
        );
        return () => { sub.unsubscribe(); }
    }, [id, type, connect, session])

    useEffect(() => {
        if (type && id)
            return;
        if (type && id)
            return;
        const time = setInterval(() => {
            board.load(fen);
            if (board.isGameOver()) {
                setFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
                return;
            }
            const allValidMoves = board.moves();
            const allGoodMoves = allValidMoves.filter((move) => {
                const newBoard = new Chess(board.fen());
                const doMove = newBoard.move(move);
                if (newBoard.isCheck())
                    return true;

                const isCapture = doMove.isCapture();
                const isEnPassant = doMove.isEnPassant();
                const isKingsideCastle = doMove.isKingsideCastle();
                const isQueensideCastle = doMove.isQueensideCastle();
                const isPromotion = doMove.isPromotion();

                return isCapture || isEnPassant || isKingsideCastle || isQueensideCastle || isPromotion;
            })
            const movesPool = allGoodMoves.length > 0 ? allGoodMoves : allValidMoves;
            const randomMoveId = Math.floor(Math.random() * movesPool.length);
            const move = board.move(movesPool[randomMoveId]);
            setSquareStyle({
                [move.to]: {
                    backgroundColor: "rgba(255,238,140,.5)"
                },
                [move.from]: {
                    backgroundColor: "rgba(255,238,140,.5)"
                }
            })
            setFen(board.fen());
        }, 1000);

        return () => { clearInterval(time); }


    }, [fen])


    const chessboardOptions = {
        boardStyle: {
            width: "100%",
            height: "100%",
        },
        boardStyle: {
            width: "100%",
            height: "100%",
        },
        darkSquareStyle: {
            backgroundColor: dark
        },
        darkSquareNotationStyle: {
            color: dark
        },
        lightSquareStyle: {
            backgroundColor: light
        },
        lightSquareNotationStyle: {
            color: light
        },
        position: fen,
        animationDurationInMs: 150,
        squareStyles: squareStyle,

    }
    return (
        <div
            ref={boardContainerRef}
            className="w-full h-full min-w-0 min-h-0"
        >
            {boardReady && (
                <Chessboard options={chessboardOptions} />
            )}
        </div>
    );
}
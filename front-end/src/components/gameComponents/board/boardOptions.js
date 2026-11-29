import { Chess } from "chess.js";
import { addPremove, setBoard, setGhost, setPremove, useBoardStore } from "../../../store/boardStore";
import { updateStyle } from "./style";
import { isTrue, useGameSettingStore } from "../../../store/gameSettingStore";
import { useEffect } from "react";


function onSquareRightClick() {
    const isPremove = useBoardStore.getState().isPremove;
    const moves = useBoardStore.getState().moves;
    const isGhost = useBoardStore.getState().isGhost;

    if (isPremove || isGhost) {
        setPremove(false);
        setGhost(false);
        addPremove(null);
        setBoard({
            fen: moves[moves.length - 1].fen,
            to: moves[moves.length - 1].to,
            from: moves[moves.length - 1].from,
            go: moves.length - 1
        })
    }
}


export function boardOptions({ onDrop, onClick, squareStyle, setSquareStyle, squarClick } = {}) {
    const fen = useBoardStore(state => state.fen);
    const isGhost = useBoardStore(state => (state.isGhost));
    const p = useGameSettingStore(state => state.boardPosition);
    const chess = new Chess(fen, { skipValidation: true });
    const animation = useGameSettingStore(state => state.animation);
    const dark = useGameSettingStore(state => state.dark);
    const light = useGameSettingStore(state => state.light);

    const GohstStyleD = isGhost ? "rgba(100, 120, 150, 0.50)" : dark;
    const GohstStyleW = isGhost ? "rgba(240, 240, 245, 0.55)" : light;

    if (!fen)
        return;

    if (chess.isCheckmate()) {
        if (chess.turn() == 'b') {
            const blackKing = chess.findPiece({ type: 'k', color: 'b' });

            const style = {};

            style[blackKing] = {
                transform: "rotate(45deg)"
            }
        }

    }
    if (typeof onDrop !== 'function') {
        const chessboardOptions = {
            darkSquareStyle: {
                backgroundColor: GohstStyleD
            },
            darkSquareNotationStyle: {
                color: GohstStyleW
            },
            lightSquareStyle: {
                backgroundColor: GohstStyleW
            },
            lightSquareNotationStyle: {
                color: GohstStyleD
            },
            position: fen,
            animationDurationInMs: 150,
            boardOrientation: p || 'white',

        }
        return chessboardOptions
    }

    useEffect(() => {
        if (fen) {
            updateStyle(setSquareStyle, null);
        }
    }, [fen, setSquareStyle])

    const chessboardOptions = {
        darkSquareStyle: {
            backgroundColor: GohstStyleD
        },
        darkSquareNotationStyle: {
            color: GohstStyleW
        },
        lightSquareStyle: {
            backgroundColor: GohstStyleW
        },
        lightSquareNotationStyle: {
            color: GohstStyleD
        },
        onPieceDrop: onDrop,
        onPieceClick: onClick,
        position: fen,
        animationDurationInMs: 150,
        squareStyles: squareStyle,
        boardOrientation: p || 'white',
        onSquareRightClick: (square, piece) => onSquareRightClick(square, piece, setSquareStyle, squareStyle),
        onSquareClick: squarClick,
        showAnimations: isTrue(animation)

    }
    return chessboardOptions;
}
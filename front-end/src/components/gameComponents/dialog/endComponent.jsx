import { Clipboard, Shuffle } from "lucide-react";
import { cancelMatchmaking, joinMatchmaking } from "../../../WebSocket/matchMaking";
import { Chess } from "chess.js";
import { toast } from "sonner";
import { usePlayer } from "../../../store/playerStore";
import { useBoardStore } from "../../../store/boardStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "../../../store/gameStore";
import { useEffect, useState } from "react";


export function NewOpenent({search}) {
    const { Websocket, connect} = useWebsocket();
    const id = useGameStore(state => state.id);
    const [status, setStatus] = useState(false);

    const gameType = useGameStore(state => state.gameType);
    const baseTime = useGameStore(state => state.baseTime);
    const additionTime = useGameStore(state => state.additionTime);

    useEffect(() => {
        setStatus(false);
    }, [id])

    return (
        <button
            className={`p-2.5 flex justify-center items-center gap-2 bg-gray-900/80 border border-gray-800 hover:border-amber-500/40
                w-full h-11 rounded-xl text-gray-200 transition-all cursor-pointer hover:bg-gray-800
                    active:scale-[0.98] shadow-sm disabled:bg-gray-700/80 disabled:text-gray-500/80 disabled:cursor-not-allowed`}
            role="button"
            onClick={() => 
                {
                    if (!status) {
                        joinMatchmaking(Websocket, connect, gameType, Number(Number(baseTime) / 1000), additionTime)
                        setStatus(true)
                    }
                    else {
                        cancelMatchmaking(Websocket, connect, gameType, Number(Number(baseTime) / 1000), additionTime);
                        setStatus(false);
                    }
                }}
            disabled={search}
        >
            {status ? (
                <div className="flex gap-2 w-full h-full justify-center items-center">
                    <div className="size-2.5 bg-bright_golden rounded-sm animate-square-spin"></div>
                    <div className="size-2.5 bg-bright_golden rounded-sm animate-square-spin"></div>
                    <div className="size-2.5 bg-bright_golden rounded-sm animate-square-spin"></div>
                </div>
            ) : (
                <>
                    <Shuffle className={` shrink-0 ${search ? "text-bright_golden/45" : "text-bright_golden"}`} size={18} />
                    <p className="font-semibold text-xs sm:text-sm truncate">New Opponent</p>
                </>
            )}
        </button>
    );
}

export function CopyPGN() {
    const { whitePlayer, blackPlayer } = usePlayer.getState();
    const moves = useBoardStore.getState().moves;

    function getPGN() {
        const chess = new Chess();
        chess.setHeader('White', whitePlayer.username);
        chess.setHeader('Black', blackPlayer.username);
        chess.setHeader('WhiteElo', whitePlayer.elo);
        chess.setHeader('BlackElo', blackPlayer.elo);

        for (let move of moves) {
            chess.move(move.san);
        }

        navigator.clipboard.writeText(chess.pgn()).then(() => {
            toast.success("The PGN successfully copied to clipboard!")
        }).catch(() => {
            toast.error("Error when try to copy PGN to clipboard!");
        })
    }

    return (
        <div
            className="p-2.5 flex justify-center items-center gap-2 bg-gray-900/80 border border-gray-800 hover:border-amber-500/40 w-full h-11 rounded-xl text-gray-200 transition-all cursor-pointer hover:bg-gray-800 active:scale-[0.98] shadow-sm"
            onClick={getPGN}
            role="button"
        >
            <Clipboard className="text-bright_golden shrink-0" size={18} />
            <p className="font-semibold text-xs sm:text-sm truncate">PGN / FEN</p>
        </div>
    );
}
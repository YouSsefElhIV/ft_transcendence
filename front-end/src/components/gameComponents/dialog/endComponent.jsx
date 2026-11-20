import { Clipboard, Shuffle } from "lucide-react";
import matchMicking, { cancelMatchmaking, joinMatchmaking } from "../../../WebSocket/matchMaking";
import { Chess } from "chess.js";
import { toast } from "sonner";
import { usePlayer } from "../../../store/playerStore";
import { useBoardStore } from "../../../store/boardStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "../../../store/gameStore";
import { useEffect, useState } from "react";

// export function NewOpenent() {

//     const { Websocket, connect } = useWebsocket();
//     const nav = useNavigate();
//     const id = useGameStore(state => state.id);
//     const [status, setStatus] = useState(false);

//     // baseTime: 0, // sec
//     // additionTime: 0, // sec

//     const gameType = useGameStore(state => state.gameType);
//     const baseTime = useGameStore(state => state.baseTime);
//     const additionTime = useGameStore(state => state.additionTime);

//     useEffect(() => {
//         setStatus(false);
//     }, [id])

//     return <>
//         <div className="p-2 flex justify-center items-center gap-1 bg-hover_border w-full h-10 rounded-md md:text-center hover:bg-primary" role="button"
//             onClick={() => joinMatchmaking(Websocket, connect, gameType, baseTime, additionTime) && setStatus(true)}>
//                 {/* I need to change the animation of waiting to same of home page ! */}
//                 {status ? <>
//                     <div className="flex gap-3 w-full h-full justify-center items-center">
//                         <div className="size-3 bg-bright_golden relative animate-square-spin"></div>
//                         <div className="size-3 bg-bright_golden relative animate-square-spin"></div>
//                         <div className="size-3 bg-bright_golden relative animate-square-spin"></div>
//                     </div>
//                 </>:
//             <>
//                 <Shuffle color="#FFC300" />
//                 <p className="font-medium">New Opponent</p>
//             </>}

//         </div>
//     </>
// }


// export function CopyPGN() {

//     const { whitePlayer, blackPlayer } = usePlayer.getState();
//     const moves = useBoardStore.getState().moves;

//     /*
//     * - Extaract PGN from moves array and 
//     * copy to client Clipboard 
//   */

//     function getPGN() {
//         const chess = new Chess();
//         chess.setHeader('White', whitePlayer.username);
//         chess.setHeader('Black', blackPlayer.username);
//         chess.setHeader('WhiteElo', whitePlayer.elo);
//         chess.setHeader('BlackElo', blackPlayer.elo);

//         for (let move of moves) {
//             console.log(move);
//             chess.move(move.san);
//         }


//         // I need to add download !!!!!!!!!!!!!!!!!!!!

//         navigator.clipboard.writeText(chess.pgn()).then(() => {
//             toast.success("The PGN successfully copied to clipboard!")
//         }).catch(() => {
//             toast.error("Error when try to copy PGN to clipboard!");
//         })

//     }

//     return <>
//         <div className="p-2 flex justify-center items-center gap-1 bg-hover_border w-full h-10 rounded-md md:text-center hover:bg-primary"
//             onClick={getPGN}
//             role="button"
//         >
//             {/* <Download color="#FFC300" /> */}
//             <Clipboard color="#FFC300" />
//             <p className="">PGN / FEN</p>
//         </div>
//     </>

// }


export function NewOpenent({search}) {
    const { Websocket, connect, session } = useWebsocket();
    const nav = useNavigate();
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
            console.log(move);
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
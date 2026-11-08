import { Clipboard, Shuffle } from "lucide-react";
import matchMicking, { joinMatchmaking } from "../../../WebSocket/matchMaking";
import { Chess } from "chess.js";
import { toast } from "sonner";
import { usePlayer } from "../../../store/playerStore";
import { useBoardStore } from "../../../store/boardStore";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "../../../store/gameStore";
import { useEffect, useState } from "react";

export function NewOpenent() {

    const { Websocket, connect } = useWebsocket();
    const nav = useNavigate();
    const id = useGameStore(state => state.id);
    const [status, setStatus] = useState(false);

    const gameType = useGameStore(state => state.gameType);

    useEffect(() => {
        setStatus(false);
    }, [id])

    return <>
        <div className="p-2 flex justify-center items-center gap-1 bg-hover_border w-full h-10 rounded-md md:text-center hover:bg-primary" role="button"
            onClick={() => joinMatchmaking(Websocket, connect, gameType) && setStatus(true)}>
                {status ? <>
                    <div className="flex gap-3 w-full h-full justify-center items-center">
                        <div className="size-3 bg-bright_golden relative animate-square-spin"></div>
                        <div className="size-3 bg-bright_golden relative animate-square-spin"></div>
                        <div className="size-3 bg-bright_golden relative animate-square-spin"></div>
                    </div>
                </>:
            <>
                <Shuffle color="#FFC300" />
                <p className="font-medium">New Opponent</p>
            </>}

        </div>
    </>
}


export function CopyPGN() {

    const { whitePlayer, blackPlayer } = usePlayer.getState();
    const moves = useBoardStore.getState().moves;

    /*
    * - Extaract PGN from moves array and 
    * copy to client Clipboard 
  */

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


        // I need to add download !!!!!!!!!!!!!!!!!!!!

        navigator.clipboard.writeText(chess.pgn()).then(() => {
            toast.success("The PGN successfully copied to clipboard!")
        }).catch(() => {
            toast.error("Error when try to copy PGN to clipboard!");
        })

    }

    return <>
        <div className="p-2 flex justify-center items-center gap-1 bg-hover_border w-full h-10 rounded-md md:text-center hover:bg-primary"
            onClick={getPGN}
            role="button"
        >
            {/* <Download color="#FFC300" /> */}
            <Clipboard color="#FFC300" />
            <p className="">PGN / FEN</p>
        </div>
    </>

}
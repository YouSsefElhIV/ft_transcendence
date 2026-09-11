import { Chess } from "chess.js";
import { addPremove, removeFirstPremove, setPremove, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
// import { useWebsocket } from "../../../WebSocket/websocketContext";



export function sendPremove(Websocket)
{
    const isPremove = useBoardStore.getState().isPremove;
    // const { Websocket } = useWebsocket();
    const Premoves = useBoardStore.getState().premoves;
    const fen = useBoardStore.getState().fen;
    const id = useGameStore.getState().id;

    // console.log(Premoves.length);
    console.log("PREMOOOOOOOOOVE");
    console.log(isPremove);
    console.log(Premoves.length);

    if (isPremove && Premoves.length > 0) {
        // for (let i = 0; i < Premoves.length ; i++) {
            // console.log(Premoves[i].fen + " : " + Premoves[i].from + " => " + Premoves[i].to);
            const { from, to } = Premoves[0];
            try {
                const board = new Chess(fen);
                const move = board.move(from + to);
                const sendMove = {
                    oldfen: fen,
                    newfen: board.fen(),
                    gameId: id,
                    moveFrom: from,
                    moveTo: to,
                    moveValue: from + to,
                    playerId: 1,
                    san: move.san,
                    uci: from + to
                }
                Websocket.publish("/app/game/" + id + "/move", sendMove);
                removeFirstPremove();
            } catch {
                setPremove(false);
                addPremove(null);
                return ;
            }
    }
}
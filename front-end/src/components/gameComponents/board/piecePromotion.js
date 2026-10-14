import { Chess } from "chess.js";
import { addPremove, removeFirstPremove, setPremove, useBoardStore, getFirstPremove, setBoard } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
// import { useWebsocket } from "../../../WebSocket/websocketContext";



export function sendPremove(Websocket, boardFen)
{
    const isPremove = useBoardStore.getState().isPremove;
    // const { Websocket } = useWebsocket();
    const Premoves = useBoardStore.getState().premoves;
    const fen = useBoardStore.getState().fen;
    const id = useGameStore.getState().id;
    const gameType = useGameStore.getState().gameType;

    // console.log(Premoves.length);
    console.log("PREMOOOOOOOOOVE");
    console.log(boardFen);
    console.log("=====================");
    console.log(Premoves);

    if (isPremove && Premoves.length > 0) {
            const { from, to, Promotion} = Premoves[0];
            console.log(Promotion);
            try {
                const board = new Chess(boardFen);
                const move = Promotion ? board.move({from, to, promotion: Promotion}): board.move({from, to});
                const sendMove = {
                    oldfen: boardFen,
                    newfen: board.fen(),
                    gameId: id,
                    moveFrom: from,
                    moveTo: to,
                    moveValue: from + to,
                    playerId: 1,
                    san: move.san,
                    uci: from + to,
                    promotion: Promotion
                }
                // setBoard(sendMove);
                Websocket.publish("/app/game/" + gameType + "/" + id + "/move", sendMove);
                removeFirstPremove();
                if (Premoves.length == 1) {
                    setPremove(false);
                    addPremove(null);
                }
            } catch (e) {
                console.log("-------------------[ DEBUG PREMOVES ]-------------------")
                console.log(fen);
                const board = new Chess(fen);
                console.log(board.ascii());
                console.log("Prmove doesn't send because => " + e);
                console.log("-------------------[ END DEBUG PREMOVES ]-------------------")
                setPremove(false);
                addPremove(null);
                return ;
            }

    }
}
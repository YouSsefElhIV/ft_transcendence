import { Chess } from "chess.js";
import { addPremove, removeFirstPremove, setPremove, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";

export function sendPremove(Websocket, boardFen)
{
    const isPremove = useBoardStore.getState().isPremove;
    const Premoves = useBoardStore.getState().premoves;
    const id = useGameStore.getState().id;
    const gameType = useGameStore.getState().gameType;

    if (isPremove && Premoves.length > 0) {
            const { from, to, Promotion} = Premoves[0];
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
                Websocket.publish("/app/game/" + gameType + "/" + id + "/move", sendMove);
                removeFirstPremove();
                if (Premoves.length == 1) {
                    setPremove(false);
                    addPremove(null);
                }
            } catch (e) {
                setPremove(false);
                addPremove(null);
                return ;
            }

    }
}
import { Chess } from "chess.js";
import { useEffect } from "react";
import { updateStyle } from "./style";


export function useBoard({player, SetBoard, SetFen, setSquareStyle, setTurn}) {
    useEffect(() => {
        if (player.fen) {
            const chess = new Chess(player.fen);
            SetBoard(chess);
            SetFen(player.fen);
            if (player.from && player.to) {
                const chessnew = new Chess(player.fen);

                updateStyle(chessnew, player.from, player.to, setSquareStyle, setTurn);
            }
        }

    }, [player.fen]);
}


export function useWebsocketHook({connect, player, Websocket, SetBoard, setSquareStyle, setTurn, setPlayer, setWtime, setBtime, board, SetFen}) {
    useEffect(() => {

        if (!connect || !player.id)
            return;
    
        const subMove = Websocket.subscribe(
            `/topic/game/${player.id}/move`,
            (msg) => {
                const body = JSON.parse(msg.body);
    
                const chess = new Chess(body.newfen);

    
                SetBoard(chess);
                updateStyle(board, body.moveFrom, body.moveTo, setSquareStyle, setTurn);
                SetFen(body.newfen);
                setPlayer(prv => ({
                    ...prv,
                    fen : body.newfen,
                    from : body.moveFrom,
                    to: body.moveTo,
                    whiteCapture: body.whiteCapture,
                    blackCapture: body.blackCapture,
                    btime: body.blackTime,
                    wtime: body.whiteTime,
                    san: body.san
                }));
                setWtime(Number(body.whiteTime));
                setBtime(Number(body.blackTime));
            }
        );
    
        
    
        return () => {
            subMove.unsubscribe();
        };
    
    }, [connect, player.id]);
}
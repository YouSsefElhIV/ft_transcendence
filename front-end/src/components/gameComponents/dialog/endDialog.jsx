import { useContext } from "react";
import { gameContext } from "../game";
import matchMicking from "../../../WebSocket/matchMaking";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";
import { useStatusStore } from "../../../store/StatusStore";
import { resetBoard, setBoard, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";

export default function EndDialog({endRef}) {

    const { Websocket, connect } = useWebsocket();
    const status = useStatusStore(state => state.status);
    const message = useStatusStore(state => state.message);
    const nav = useNavigate();
    const moves = useBoardStore(state => state.moves);
    const GameStatus = useGameStore(state => state.status);
    const GameMessage = useGameStore(state => state.message);

    let Winner;

    // if (player.status == "FINISHED") {
    //     Winner = player.winner;
    // }
    if (GameStatus == "ABORTED" || GameStatus == "FINISHED") {
      Winner = GameMessage;
    }
  
    function review() {
      endRef.current?.close();
      // setBoard({
      //   fen: 
      // })
      console.log(moves);
      resetBoard();
      // setBoard({})
      // setBoard({
      //   fen: moves[0].fen,
      //   from: moves[0].from,
      //   to: moves[0].to,
      //   whiteCapture: moves[0].whiteCapture,
      //   blackCapture: moves[0].blackCapture,
      //   blackTime: moves[0].btime,
      //   whiteTime: moves[0].wtime
      // })
    }
  
    return (
        <dialog
          ref={endRef}
          className="bg-primary text-white rounded-xl p-2 m-auto max-w-96"
        >
          <div className="flex flex-col justify-center items-center">
            <h2 className="text-xl font-bold">THE GAME END</h2>
            <hr className="h-1 w-full border-0 bg-red-600 m-4"></hr>
    
            <p className="p-3">{`${GameMessage}`}</p>
    
            <div className="flex gap-4">
              <button
                onClick={() => {matchMicking(Websocket, connect, nav); endRef.current?.close()}}
                className="rounded-xl p-2 w-26 font-semibold hover:bg-green-400"
              >
                NEW GAME
              </button>
    
              <button
                onClick={review}
                className="rounded-xl p-2 w-20 font-semibold hover:bg-red-600"
              >
                REVIEW
              </button>
            </div>
          </div>
        </dialog>
      );
}
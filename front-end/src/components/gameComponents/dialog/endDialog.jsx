import { useContext } from "react";
import { gameContext } from "../game";
import matchMicking from "../../../WebSocket/matchMaking";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";

export default function EndDialog({endRef}) {
    const { player } = useContext(gameContext);

    const { Websocket, connect } = useWebsocket();
    const nav = useNavigate();

    let Winner;

    if (player.status == "FINISHED") {
        Winner = player.winner;
    }
  
    function review() {
      endRef.current?.close();
    }
  
    return (
        <dialog
          ref={endRef}
          className="bg-[#222e4a] text-white rounded-xl p-6 m-auto"
        >
          <div className="flex flex-col justify-center items-center">
            <h2 className="text-xl">THE GAME END</h2>
    
            <p>{`${Winner} Wins!... By... CheckMate!`}</p>
    
            <div className="flex gap-4">
              <button
                onClick={() => {matchMicking(Websocket, connect, nav); endRef.current?.close()}}
                className="mt-4 border rounded-lg px-4 py-2 bg-green-600"
              >
                NEW GAME
              </button>
    
              <button
                onClick={review}
                className="mt-4 border rounded-lg px-4 py-2 bg-red-600"
              >
                REVIEW
              </button>
            </div>
          </div>
        </dialog>
      );
}
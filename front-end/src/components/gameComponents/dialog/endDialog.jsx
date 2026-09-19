import { useContext } from "react";
import { gameContext } from "../game";
import matchMicking from "../../../WebSocket/matchMaking";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";
import { useStatusStore } from "../../../store/StatusStore";

export default function EndDialog({endRef}) {

    const { Websocket, connect } = useWebsocket();
    const status = useStatusStore(state => state.status);
    const message = useStatusStore(state => state.message);
    const nav = useNavigate();

    let Winner;

    // if (player.status == "FINISHED") {
    //     Winner = player.winner;
    // }
    if (status == "ABORTED" || status == "FINISHED") {
      Winner = message;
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
    
            <p>{`${message}`}</p>
    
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
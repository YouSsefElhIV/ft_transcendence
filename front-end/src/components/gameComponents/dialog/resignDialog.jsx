import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useContext } from "react";
import { gameContext } from "../game";

export default function ResignDialog({resignRef}) {
    const { Websocket, connect } = useWebsocket();
    const { player } = useContext(gameContext);
  
    function accept() {
      if (!connect) return;
  
      const msg = {
        status: "resign",
      };
      Websocket.publish("/app/game/" + player.id + "/resign", msg);
      resignRef.current?.close();
    }
  
    function reject() {
      resignRef.current?.close();
    }
    return (
        <dialog
          ref={resignRef}
          className="bg-[#222e4a] text-white rounded-xl p-6 m-auto"
        >
          <div className="flex flex-col justify-center items-center">
            <h2 className="text-xl">Resign</h2>
    
            <p>You want to resign, you will lose this match !</p>
    
            <div className="flex gap-4">
              <button
                onClick={reject}
                className="mt-4 border rounded-lg px-4 py-2 bg-green-600"
              >
                CANCEL
              </button>
    
              <button
                onClick={accept}
                className="mt-4 border rounded-lg px-4 py-2 bg-red-600"
              >
                RESIGN
              </button>
            </div>
          </div>
        </dialog>
      );
}
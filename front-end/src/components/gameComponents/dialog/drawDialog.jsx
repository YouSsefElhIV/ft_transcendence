import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useContext } from "react";
import { gameContext } from "../game";
import { toast } from 'sonner'

export default function drawDialog(Websocket, connect, player) {
  // const { Websocket, connect } = useWebsocket();
  // const { player } = useContext(gameContext);

  toast.custom(() => (
    <div className="flex flex-col justify-center items-center bg-[#222e4a] text-white rounded-xl p-6">
      <h2 className="text-xl">Draw</h2>

      <p>Your opponent send a draw to you</p>

      <div className="flex gap-4">
        <button
          onClick={reject}
          className="mt-4 border rounded-lg px-4 py-2 bg-red-600"
        >
          REJECT
        </button>

        <button
          onClick={accept}
          className="mt-4 border rounded-lg px-4 py-2 bg-green-600"
        >
          ACCEPT
        </button>
      </div>
    </div>
  ));

  function accept() {
    if (!connect) return;

    const msg = {
      status: "accept",
    };
    Websocket.publish("/app/game/" + player.id + "/draw", msg);
    dialogRef.current?.close();
  }

  function reject() {
    if (!connect)
      return;
    const msg = {
      status: "reject"
    };
    Websocket.publish("/app/game/" + player.id + "/draw", msg);
  }
}

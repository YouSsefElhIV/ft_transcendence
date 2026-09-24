import { useWebsocket } from "../../../WebSocket/websocketContext";
import { toast } from 'sonner'
import { useGameStore } from "../../../store/gameStore";

export default function drawDialog( connect, Websocket) {
  const id = useGameStore.getState().id;

  toast.custom((t) => (
    <div className="flex flex-col justify-center items-center bg-[#222e4a] text-white rounded-xl p-6">
      <h2 className="text-xl">Draw</h2>

      <p>Your opponent send a draw to you</p>

      <div className="flex gap-4">
        <button
          onClick={() => {
            reject();
            toast.dismiss(t);
          }}
          className="mt-4 border rounded-lg px-4 py-2 bg-red-600"
        >
          REJECT
        </button>

        <button
          onClick={() => {
            accept();
            toast.dismiss(t);
          }}
          className="mt-4 border rounded-lg px-4 py-2 bg-green-600"
        >
          ACCEPT
        </button>
      </div>
    </div>
  ), {
    duration: Infinity
  });

  function accept() {
    if (!connect) return;

    const msg = {
      status: "accept",
    };
    Websocket.publish("/app/game/" + id + "/draw", msg);
    // dialogRef.current?.close();
    // toast.dismiss();
  }

  function reject() {
    if (!connect)
      return;
    const msg = {
      status: "reject"
    };
    Websocket.publish("/app/game/" + id + "/draw", msg);
  }
}

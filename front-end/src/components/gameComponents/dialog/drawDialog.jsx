import { useWebsocket } from "../../../WebSocket/websocketContext";
import { toast } from 'sonner'
import { useGameStore } from "../../../store/gameStore";

export default function drawDialog( connect, Websocket) {
  const id = useGameStore.getState().id;
  const gameType = useGameStore.getState().gameType;

  toast.custom((t) => (
  <div className="w-[min(94vw,380px)] flex flex-col bg-primary text-white
    rounded-2xl border border-golden/40 shadow-2xl shadow-black/70 overflow-hidden">
    <div className="px-4 py-3 border-b border-border_color">
      <h2 className="text-lg font-bold text-center">Draw Offer</h2>
    </div>

    <div className="px-4 py-4">
      <p className="text-text_secondary text-sm text-center">
        Your opponent offers a draw.
      </p>
    </div>

    <div className="flex gap-2 px-4 pb-3">
      <button
        onClick={() => { reject(); toast.dismiss(t); }}
        className="flex-1 rounded-lg py-2 font-semibold text-sm
          bg-error_bg border border-error_border text-error_text
          hover:bg-error_text hover:text-white transition-colors"
      >
        REJECT
      </button>
      <button
        onClick={() => { accept(); toast.dismiss(t); }}
        className="flex-1 rounded-lg py-2 font-semibold text-sm
          bg-success_card_bg border border-success_border text-success_text
          hover:bg-success_text hover:text-white transition-colors"
      >
        ACCEPT
      </button>
    </div>

  </div>
), { duration: 60000 });

  function accept() {
    if (!connect) return;

    const msg = {
      status: "accept",
    };
    Websocket.publish("/app/game/" + gameType + "/" + id + "/draw", msg);
  }

  function reject(status) {
    if (!connect)
      return;
    const msg = {
      status: "reject",
      all: status ? "yes" : "no"
    };
    Websocket.publish("/app/game/" + gameType + "/" + id + "/draw", msg);
  }
}

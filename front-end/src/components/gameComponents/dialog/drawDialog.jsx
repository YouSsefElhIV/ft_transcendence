import { useWebsocket } from "../../../WebSocket/websocketContext";
import { toast } from 'sonner'
import { useGameStore } from "../../../store/gameStore";

export default function drawDialog( connect, Websocket) {
  const id = useGameStore.getState().id;
  const gameType = useGameStore.getState().gameType;

  // toast.custom((t) => (
  //   <div className="flex flex-col justify-center items-center bg-[#222e4a] text-white rounded-xl p-6">
  //     <h2 className="text-xl">Draw</h2>

  //     <p>Your opponent send a draw to you</p>

  //     <div className="flex gap-4 p-2">
  //       <button
  //         onClick={() => {
  //           reject();
  //           toast.dismiss(t);
  //         }}
  //         className="mt-4 border rounded-lg px-4 py-2 bg-red-600"
  //       >
  //         REJECT
  //       </button>

  //       <button
  //         onClick={() => {
  //           accept();
  //           toast.dismiss(t);
  //         }}
  //         className="mt-4 border rounded-lg px-4 py-2 bg-green-600"
  //       >
  //         ACCEPT
  //       </button>
  //     </div>
  //     <div role="button" className="w-fit pt-2 hover:text-error_text" onClick={() => {
  //       reject("forever")
  //     }}>
  //       <p>Disable Draw Offers in this Game ?!</p>
  //     </div>
  //   </div>
  // ), {
  //   duration: 60000
  // });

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

    {/* <button
      role="button"
      className="w-full pb-3 text-xs text-text_secondary
        hover:text-error_text transition-colors"
      onClick={() => { reject("forever"); }}
    >
      Disable Draw Offers in this Game?!
    </button> */}
  </div>
), { duration: 60000 });

  function accept() {
    if (!connect) return;

    const msg = {
      status: "accept",
    };
    Websocket.publish("/app/game/" + gameType + "/" + id + "/draw", msg);
    // dialogRef.current?.close();
    // toast.dismiss();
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

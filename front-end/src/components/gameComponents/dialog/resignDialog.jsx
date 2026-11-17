import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useEffect, useState } from "react";
import { useBoardStore } from "../../../store/boardStore";

import resign from "../../../assets/images/resign.png"
import { useGameStore } from "../../../store/gameStore";

export default function ResignDialog({ resignRef }) {
  const { Websocket, connect, session } = useWebsocket();
  const moves = useBoardStore(state => state.moves);
  const [canResign, setCanResign] = useState(moves.length > 1);
  const id = useGameStore(state => state.id);
  const gameType = useGameStore(state => state.gameType);

  useEffect(() => {
    setCanResign(moves.length > 1);
  }, [moves.length]);


  function accept() {
    if (!connect) return;

    const msg = {
      status: canResign ? "resign" : "abort",
    };
    Websocket.publish("/app/game/" + gameType + "/" + id + "/resign", msg);
    resignRef.current?.close();
  }

  function reject() {
    resignRef.current?.close();
  }

  return (
    <dialog
      ref={resignRef}
      className="bg-primary text-white rounded-2xl m-auto w-[min(95vw,440px)]
      border border-golden/40 shadow-2xl shadow-black/70
      backdrop:bg-black/70 backdrop:backdrop-blur-sm
      p-0 overflow-hidden"
    >
      <div className="flex flex-col">
        <div className="flex justify-center items-center px-4 py-3 border-b border-border_color">
          <h2 className="text-lg md:text-xl font-bold tracking-wide">
            {canResign ? "Resign" : "Abort"}
          </h2>
        </div>

        <div className="px-5 py-5">
          <p className="text-text_secondary text-sm md:text-base leading-relaxed text-center">
            {canResign
              ? "Are you sure you want to resign? Resigning will result in a loss for this match."
              : "Are you sure you want to leave this game? Leaving may result in a forfeit."}
          </p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <button
            onClick={reject}
            className="flex-1 rounded-lg py-2.5 font-semibold text-sm md:text-base
            text-text_primary bg-secondary/60 border border-border_color
            hover:bg-secondary hover:border-hover_border transition-colors"
          >
            CANCEL
          </button>
          <button
            onClick={accept}
            className={`flex-1 rounded-lg py-2.5 font-semibold text-sm md:text-base
            border transition-colors text-white
            ${canResign
                ? "bg-error_bg border-error_border hover:bg-error_text"
                : "bg-success_card_bg border-success_border hover:bg-success_text"}`}
          >
            {canResign ? "RESIGN" : "ABORT"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
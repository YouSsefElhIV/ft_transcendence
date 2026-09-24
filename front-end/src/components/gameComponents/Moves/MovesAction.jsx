import { useWebsocket } from "../../../WebSocket/websocketContext";

import { useState, useEffect } from "react";

import {Flag, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight} from "lucide-react";

import { Chess } from "chess.js";
import { useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { Settings } from "lucide-react";

export default function MovesAction({resignRef, goFirst, goEnd, goLeft, goRghit, settings}) {

  const fen = useBoardStore(state => state.fen);
  const id = useGameStore(state => state.id);
  const [canResign, setCanResign] = useState(false);
  const moves = useBoardStore(state => state.moves);
  const go = useBoardStore(state => state.go);

  const {Websocket, connect} = useWebsocket();

  useEffect(() => {
    setCanResign(moves.length > 1);
  }, [fen]);


  function sendDraw() {
    if (!connect)
      return;

    const msg = {
      status: "draw"
    }
    Websocket.publish("/app/game/" + id + "/draw", msg);
  }

  function Resign() {
    if (!resignRef.current)
      return;
    resignRef.current.open ? resignRef.current.close() : resignRef.current.showModal();
  }

  function setting() {
    if (!settings.current) return;
    settings.current.open
      ? settings.current.close()
      : settings.current.showModal();
  }



  return (
    <div className="grid grid-flow-col h-auto border-[3px] border-gray-700 rounded-xl p-2 justify-between overflow-clip">
      <div className="flex gap-3 justify-center items-center">
        <button
          className="bg-red-600 rounded-md size-8 sm:h-9 sm:w-14 border-gray-500 flex justify-center items-center"
          onClick={Resign}
        >
          { canResign ? <Flag className="size-6 sm:size-8"/> : <X className="size-6 sm:size-8" />}
        </button>
        <button
          className="bg-golden rounded-md size-8 sm:h-9 sm:w-14 border border-gray-500"
          onClick={sendDraw}
        >
          <span className="text-white text-xl font-extrabold sm:text-2xl">½</span>
        </button>
        {settings? <button className="grid" onClick={setting}>
          <Settings className="size-6 sm:size-8"/>
        </button>: <></>}
      </div>
      <div className="flex gap-2">
        <button onClick={goFirst} disabled={go === -1} className="disabled:cursor-not-allowed">
          <ChevronsLeft className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500"/>
        </button>
        <button onClick={goLeft} disabled={go === 0} className="disabled:cursor-not-allowed">
          <ChevronLeft className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500" />
        </button>
        <button onClick={goRghit} disabled={go === moves.length - 1} className="disabled:cursor-not-allowed">
          <ChevronRight size={30} className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500"/>
        </button>
        <button onClick={goEnd} disabled={go === moves.length - 1} className="disabled:cursor-not-allowed">
          <ChevronsRight className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500"/>
        </button>
      </div>
    </div>
  );
}

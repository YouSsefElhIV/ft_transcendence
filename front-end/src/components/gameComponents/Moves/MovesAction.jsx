import { useWebsocket } from "../../../WebSocket/websocketContext";

import { useState, useEffect } from "react";

import {Flag, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight} from "lucide-react";

import { Chess } from "chess.js";
import { useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";

export default function MovesAction({resignRef, goFirst, goEnd, goLeft, goRghit, go, length}) {

  const fen = useBoardStore(state => state.fen);
  const id = useGameStore(state => state.id);
  const [canResign, setCanResign] = useState(false);
  const moves = useBoardStore(state => state.moves);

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




  return (
    <div className="grid grid-flow-col h-auto border-[3px] border-gray-700 rounded-xl p-2 justify-between overflow-clip">
      <div className="flex gap-3 justify-center items-center">
        <button
          className="bg-red-600 rounded-xl h-10 border border-gray-500"
          onClick={Resign}
        >
          { canResign ? <Flag className="h-8 w-14"/> : <X className="h-8 w-14" />}
        </button>
        <button
          className="bg-yellow-600 rounded-xl w-14 h-full border border-gray-500"
          onClick={sendDraw}
        >
          <span className="text-white text-3xl">½</span>
        </button>
      </div>
      <div className="flex gap-3">
        <button onClick={goFirst} disabled={go === -1} className="disabled:cursor-not-allowed">
          <ChevronsLeft className="w-12 h-10 border rounded-xl border-gray-500"/>
        </button>
        <button onClick={goLeft} disabled={go === 0} className="disabled:cursor-not-allowed">
          <ChevronLeft className="w-12 h-9 border rounded-xl border-gray-500" />
        </button>
        <button onClick={goRghit} disabled={go === length - 1} className="disabled:cursor-not-allowed">
          <ChevronRight size={30} className="w-12 h-9 border rounded-xl border-gray-500"/>
        </button>
        <button onClick={goEnd} disabled={go === length - 1} className="disabled:cursor-not-allowed">
          <ChevronsRight className="w-12 h-10 border rounded-xl border-gray-500"/>
        </button>
      </div>
    </div>
  );
}

import { useContext, useEffect, useState, useRef } from "react";
import { gameContext } from "./game";
import { useWebsocket } from "../../WebSocket/websocketContext";

import ResignDialog from "./dialog/resignDialog";

import SettingsDialog from "./dialog/settingsDialog";
import MovesAction from "./Moves/MovesAction";

import { useMovesHook } from "./hooks/useMoves";
import { useBoard } from "./board/hookes";
import { useBoardStore } from "../../store/boardStore";
import { Settings } from "lucide-react";

const movesDto = [
  {
    san: "",
    fan: "",
  },
];

export function MoveList({ go }) {
  let j = 0;
  const allMoves = [];

  const moves = useBoardStore(state => state.moves);


  for (let i = 0; moves && i < moves.length; i++) {
    allMoves.push(
      <div
        key={j}
        className={`grid grid-cols-3 py-1 border-b border-gray-700 ${
          j % 2 === 0 ? "bg-[#10182B]" : "bg-[#2f406c]"
        }`}
      >
        <span className="pl-5">{j + 1}.</span>
        <span className={go === i ? " font-bold text-[#cfff4b] w-fit" : ""}>
          {moves[i]?.san || ""}
        </span>
        <span className={go === i + 1 ? "font-bold text-[#cfff4b] w-fit" : ""}>
          {moves[i + 1]?.san || ""}
        </span>
      </div>
    );
    i++;
    j++;
  }

  return <>{allMoves}</>;
}

export function Moves() {
  const { moves, go, goFirst, goEnd, goLeft, goRghit } = useMovesHook();

  const resignRef = useRef(null);
  const settingRef = useRef(null);

  function setting() {
    if (!settingRef.current) return;
    settingRef.current.open
      ? settingRef.current.close()
      : settingRef.current.showModal();
  }

  return (
    <div className="xl:flex flex-col border-2 border-gray-700 rounded-xl text-white h-full overflow-hidden gap-4 hidden">
      <div className="flex flex-shrink-0 w-full items-center justify-between p-2 border border-gray-700 rounded-xl">
        <button className="grid"> MOVES </button>
        <button className="grid" onClick={setting}>
          <Settings />
        </button>
      </div>
      <div className="w-full h-full flex flex-col p-1 overflow-y-auto scrollbar scrollbar-thumb-sky-700 scrollbar-track-sky-100">

        <MoveList moves={moves} go={go} />
      </div>
      <MovesAction
        resignRef={resignRef}
        goFirst={goFirst}
        goEnd={goEnd}
        goLeft={goLeft}
        goRghit={goRghit}
        go={go}
        length={moves.length}
      ></MovesAction>
      <ResignDialog resignRef={resignRef}></ResignDialog>
      <SettingsDialog settingRef={settingRef}></SettingsDialog>
    </div>
  );
}

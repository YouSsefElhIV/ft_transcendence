import { useContext, useEffect, useState, useRef } from "react";
import { gameContext } from "./game";
import { useWebsocket } from "../../WebSocket/websocketContext";

import ResignDialog from "./dialog/resignDialog";

import SettingsDialog from "./dialog/settingsDialog";
import MovesAction from "./Moves/MovesAction";

import { useMovesHook } from "./hooks/useMoves";

const movesDto = [
  {
    san: "",
    fan: "",
  },
];

export function MoveList({ moves, go }) {
  let j = 0;
  const allMoves = [];

  for (let i = 0; i < moves.length; i++) {
    allMoves.push(
      <div
        key={j}
        className={`grid grid-cols-3 py-1 border-b border-gray-700 ${
          j % 2 === 0 ? "bg-[#10182B]" : "bg-[#2f406c]"
        }`}
      >
        <span className="pl-5">{j + 1}.</span>
        <span className={go === i ? " font-bold text-[#F5F5F5] w-fit" : ""}>
          {moves[i].san}
        </span>
        <span className={go === i + 1 ? "font-bold text-[#F5F5F5] w-fit" : ""}>
          {moves[i + 1]?.san || ""}
        </span>
      </div>
    );
    i++;
    j++;
  }

  return <>{allMoves}</>;
}

export function Moves({ setBTime, setWTime }) {
  const { moves, go, goFirst, goEnd, goLeft, goRghit } = useMovesHook(
    setBTime,
    setWTime
  );

  const resignRef = useRef(null);
  const settingRef = useRef(null);

  function setting() {
    if (!settingRef.current) return;
    settingRef.current.open
      ? settingRef.current.close()
      : settingRef.current.showModal();
  }

  return (
    <div className=" row-span-1 w-full border-2 border-gray-700 rounded-xl text-white  flex-col gap-4 hidden xl:flex">
      <div className="flex w-full items-center justify-between p-4 border border-gray-700 rounded-xl">
        <button className="grid"> MOVES </button>
        <button className="grid" onClick={setting}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
      </div>
      <div className="w-full h-full flex flex-col p-2 overflow-y-auto">
        {/* moves here */}

        {/* {allMoves} */}

        <MoveList moves={moves} go={go} />
      </div>
      <MovesAction
        resignRef={resignRef}
        goFirst={goFirst}
        goEnd={goEnd}
        goLeft={goLeft}
        goRghit={goRghit}
      ></MovesAction>
      <ResignDialog resignRef={resignRef}></ResignDialog>
      <SettingsDialog settingRef={settingRef}></SettingsDialog>
    </div>
  );
}

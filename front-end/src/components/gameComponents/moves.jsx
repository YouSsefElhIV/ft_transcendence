// import { useEffect, useState, useRef } from "react";
// import { useWebsocket } from "../../WebSocket/websocketContext";

// import ResignDialog from "./dialog/resignDialog";

// import SettingsDialog from "./dialog/settingsDialog";
// import MovesAction from "./Moves/MovesAction";

// import { useMovesHook } from "./hooks/useMoves";
// import { useBoard } from "./board/hookes";
// import { setBoard, setGo, useBoardStore } from "../../store/boardStore";
// import { Settings } from "lucide-react";
// import { fenStringToPositionObject } from "react-chessboard";
// import { formToJSON } from "axios";
// import { useGameStore } from "../../store/gameStore";

// const movesDto = [
//   {
//     san: "",
//     fan: "",
//   },
// ];

// export function MoveList() {
//   let j = 0;
//   const allMoves = [];
//   const go = useBoardStore(state => state.go);

//   const moves = useBoardStore(state => state.moves);
//   const GameStatus = useGameStore(state => state.status);

//   // useEffect(() => {


//   for (let i = 0; moves && i < moves.length; i++) {
//     allMoves.push(
//       <div
//         key={j}
//         className={`flex justify-center items-center py-1 border-b border-gray-700 p-2 ${j % 2 === 0 ? "bg-primary" : "bg-secondary "
//           }`}
//       >
//         <span className="pl-2  w-fit">{j + 1}.</span>
//         <span className={`${go === i ? " font-bold" : "text-gray-400"} w-full text-center hover:text-bright_golden`} onClick={() => {
//           if (GameStatus === "PLAYING") {
//             setBoard({
//               fen: moves[i - 1].fen,
//               from: moves[i - 1].from,
//               to: moves[i - 1].to,
//               isGhost: i === moves.length ? false : true,
//               go: i - 1
//             })
//           }
//           else {
//             setBoard({
//               fen: moves[i - 1].fen,
//               from: moves[i - 1].from,
//               to: moves[i - 1].to,
//               whiteCapture: moves[i - 1].whiteCapture,
//               blackCapture: moves[i - 1].blackCapture,
//               blackTime: moves[i - 1].btime,
//               whiteTime: moves[i - 1].wtime,
//               isGhost: false,
//               go: i - 1
//             })
//           }
//         }}>

//           {moves[i]?.san || ""}
//           {/* {moves[i] ? (
//             <div className="flex justify-center gap-1 items-center">
//               <span>{moves[i].san}</span>
//               <p className="font-mono text-sm">:{(Number(moves[i - 1]?.wtime) - Number(moves[i].wtime)) % 60}s</p>
//             </div>
//           ) : null} */}
//         </span>
//         <span className={`${go === i + 1 ? "font-bold" : "text-gray-400"} w-full text-center hover:text-bright_golden`} onClick={() => {
//           if (GameStatus === "PLAYING") {
//             setBoard({
//               fen: moves[i].fen,
//               from: moves[i].from,
//               to: moves[i].to,
//               isGhost: i === moves.length - 1 ? false : true,
//               go: i
//             })
//           }
//           else {
//             setBoard({
//               fen: moves[i].fen,
//               from: moves[i].from,
//               to: moves[i].to,
//               whiteCapture: moves[i].whiteCapture,
//               blackCapture: moves[i].blackCapture,
//               blackTime: moves[i].btime,
//               whiteTime: moves[i].wtime,
//               isGhost: false,
//               go: i
//             })
//           }
//         }}>
//           {moves[i + 1]?.san || ""}
//         </span>
//       </div>
//     );
//     i++;
//     j++;
//   }
//   // }, [moves])

//   return <>{allMoves}</>;
// }

// export function Moves({endRef}) {
//   const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();
//   const moves = useBoardStore(state => state.moves);


//   console.log(moves);


//   const resignRef = useRef(null);
//   const settingRef = useRef(null);
//   const scrollRef = useRef(null);

//   function setting() {
//     if (!settingRef.current) return;
//     settingRef.current.open
//       ? settingRef.current.close()
//       : settingRef.current.show();
//   }
//   useEffect(() => {
//     scrollRef.current?.lastElementChild?.scrollIntoView();
//   }, [moves])

//   return (
//     <div className="xl:flex flex-col border-2 border-gray-700 rounded-xl text-white h-full overflow-hidden hidden">
//       <div className="flex flex-shrink-0 w-full items-center justify-between border border-gray-700 rounded-xl p-2">
//         <button className="grid"> MOVES </button>
//         <button className="grid" onClick={setting}>
//           <Settings />
//         </button>
//       </div>
//       <div className="w-full h-full flex flex-col overflow-y-auto scrollbar scrollbar-thumb-sky-700 scrollbar-track-sky-100 xl:p-2"
//         ref={scrollRef}>

//         <MoveList />
//       </div>
//       <MovesAction
//         resignRef={resignRef}
//         goFirst={goFirst}
//         goEnd={goEnd}
//         goLeft={goLeft}
//         goRghit={goRghit}
//         endRef={endRef}
//       // settings={settingRef}
//       ></MovesAction>
//       <ResignDialog resignRef={resignRef}></ResignDialog>
//       <SettingsDialog settingRef={settingRef}></SettingsDialog>
//     </div>
//   );
// }



import { useEffect, useState, useRef } from "react";
import { useWebsocket } from "../../WebSocket/websocketContext";

import ResignDialog from "./dialog/resignDialog";
import SettingsDialog from "./dialog/settingsDialog";
import MovesAction from "./Moves/MovesAction";

import { useMovesHook } from "./hooks/useMoves";
import { useBoard } from "./board/hookes";
import { setBoard, setGo, useBoardStore } from "../../store/boardStore";
import { Settings } from "lucide-react";
import { fenStringToPositionObject } from "react-chessboard";
import { formToJSON } from "axios";
import { useGameStore } from "../../store/gameStore";

const movesDto = [
  {
    san: "",
    fan: "",
  },
];

export function MoveList() {
  let j = 0;
  const allMoves = [];
  const go = useBoardStore(state => state.go);

  const moves = useBoardStore(state => state.moves);
  const GameStatus = useGameStore(state => state.status);

  for (let i = 0; moves && i < moves.length; i++) {
    allMoves.push(
      <div
        key={j}
        className={`grid grid-cols-[2.25rem_1fr_1fr] items-center border-b border-gray-700/40 text-sm
          ${j % 2 === 0 ? "bg-primary/40" : "bg-secondary/20"}`}
      >
        <span className="pl-2 text-[11px] text-text_secondary/60 tabular-nums">
          {j + 1}.
        </span>
        <span
          className={`py-1.5 text-center cursor-pointer transition-colors rounded
            ${go === i ? "font-bold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-bright_golden"}`}
          onClick={() => {
            if (GameStatus === "PLAYING") {
              setBoard({
                fen: moves[i - 1].fen,
                from: moves[i - 1].from,
                to: moves[i - 1].to,
                isGhost: i === moves.length ? false : true,
                go: i - 1
              })
            }
            else {
              setBoard({
                fen: moves[i - 1].fen,
                from: moves[i - 1].from,
                to: moves[i - 1].to,
                whiteCapture: moves[i - 1].whiteCapture,
                blackCapture: moves[i - 1].blackCapture,
                blackTime: moves[i - 1].btime,
                whiteTime: moves[i - 1].wtime,
                isGhost: false,
                go: i - 1
              })
            }
          }}>

          {moves[i]?.san || ""}
        </span>
        <span
          className={`py-1.5 text-center cursor-pointer transition-colors rounded
            ${go === i + 1 ? "font-bold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-bright_golden"}`}
          onClick={() => {
            if (GameStatus === "PLAYING") {
              setBoard({
                fen: moves[i].fen,
                from: moves[i].from,
                to: moves[i].to,
                isGhost: i === moves.length - 1 ? false : true,
                go: i
              })
            }
            else {
              setBoard({
                fen: moves[i].fen,
                from: moves[i].from,
                to: moves[i].to,
                whiteCapture: moves[i].whiteCapture,
                blackCapture: moves[i].blackCapture,
                blackTime: moves[i].btime,
                whiteTime: moves[i].wtime,
                isGhost: false,
                go: i
              })
            }
          }}>
          {moves[i + 1]?.san || ""}
        </span>
      </div>
    );
    i++;
    j++;
  }

  return <>{allMoves}</>;
}

export function Moves({ endRef }) {
  const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();
  const moves = useBoardStore(state => state.moves);

  const resignRef = useRef(null);
  const settingRef = useRef(null);
  const scrollRef = useRef(null);

  function setting() {
    if (!settingRef.current) return;
    settingRef.current.open
      ? settingRef.current.close()
      : settingRef.current.show();
  }

  useEffect(() => {
    scrollRef.current?.lastElementChild?.scrollIntoView();
  }, [moves])

  return (
    <div className="xl:flex flex-col border-2 border-gray-700/70 rounded-xl text-white h-full min-h-0 overflow-hidden hidden bg-black/25">
      <div className="flex flex-shrink-0 w-full items-center justify-between border-b border-gray-700/70 bg-secondary/30 px-2 py-1.5">
        <span className="text-xs font-bold tracking-wider text-text_secondary">MOVES</span>
        <button
          className="grid place-items-center size-7 rounded-md hover:bg-secondary/60 transition-colors"
          onClick={setting}
          aria-label="Game settings"
        >
          <Settings className="size-4" />
        </button>
      </div>

      <div
        className="w-full flex-1 min-h-0 flex flex-col overflow-y-auto
          scrollbar-thin scrollbar-thumb-golden/50 scrollbar-track-transparent"
        ref={scrollRef}
      >
        <MoveList />
      </div>

      <MovesAction
        resignRef={resignRef}
        goFirst={goFirst}
        goEnd={goEnd}
        goLeft={goLeft}
        goRghit={goRghit}
        endRef={endRef}
      ></MovesAction>

      <ResignDialog resignRef={resignRef}></ResignDialog>
      <SettingsDialog settingRef={settingRef}></SettingsDialog>
    </div>
  );
}
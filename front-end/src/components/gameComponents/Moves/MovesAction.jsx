// import { useWebsocket } from "../../../WebSocket/websocketContext";

// import { useState, useEffect } from "react";

// import {Flag, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight} from "lucide-react";

// import { Chess } from "chess.js";
// import { useBoardStore } from "../../../store/boardStore";
// import { useGameStore } from "../../../store/gameStore";
// import { Settings } from "lucide-react";
// import { usePlayer } from "../../../store/playerStore";
// import { CopyPGN, NewOpenent } from "../dialog/endComponent";

// export default function MovesAction({resignRef, goFirst, goEnd, goLeft, goRghit, endRef, settings}) {

//   const fen = useBoardStore.getState().fen;
//   const id = useGameStore.getState().id;
//   const [canResign, setCanResign] = useState(false);
//   const moves = useBoardStore(state => state.moves);
//   const go = useBoardStore(state => state.go);
//   const {whitePlayer, blackPlayer} = usePlayer();
//   const gameStatus = useGameStore(state => state.status);
//   const gameType = useGameStore(state => state.gameType);

//   const isPlayer = whitePlayer.isYou || blackPlayer.isYou;

//   const {Websocket, connect} = useWebsocket();

//   useEffect(() => {
//     setCanResign(moves.length > 1);
//   }, [fen]);


//   function sendDraw() {
//     if (!connect)
//       return;

//     const msg = {
//       status: "draw"
//     }
//     Websocket.publish("/app/game/" + gameType + "/" + id + "/draw", msg);
//   }

//   function Resign() {
//     if (!resignRef.current)
//       return;
//     resignRef.current.open ? resignRef.current.close() : resignRef.current.show();
//   }

//   function setting() {
//     if (!settings.current) return;
//     settings.current.open
//       ? settings.current.close()
//       : settings.current.show();
//   }

//   function Abort() {

//     // if (!resignRef.current)
//     //   return;
//     // resignRef.current.open ? resignRef.current.close() : resignRef.current.show();
//   }



//   return (
//     <div className={`grid grid-flow-col h-auto border-[3px] border-gray-700 rounded-xl p-2 ${isPlayer && gameStatus === "PLAYING" ? "justify-between": "justify-center"}  overflow-clip`}>
//       <div className={` ${ isPlayer && gameStatus === "PLAYING" ? "flex" : "hidden" } flex gap-3 justify-center items-center`} hidden={!isPlayer}>
//         <button
//           className={`bg-red-600 rounded-md size-8 sm:h-9 sm:w-14 border-gray-500 ${isPlayer || gameStatus !== "PLAYING" ? "flex": "heddin"} justify-center items-center`}
//           onClick={Resign}
//           hidden={!isPlayer || gameStatus !== "PLAYING"}
//         >
//           { canResign ? <Flag className="size-6 sm:size-8"/> : <X className="size-6 sm:size-8" />}
//         </button>
//         <button
//           className="bg-bright_golden rounded-md size-8 sm:h-9 sm:w-14 border border-gray-500"
//           onClick={sendDraw}
//           hidden={!isPlayer || gameStatus !== "PLAYING"}
//         >
//           <span className="text-white text-xl font-extrabold sm:text-2xl">½</span>
//         </button>

//         {settings? <button className="grid justify-center items-center" onClick={setting}>
//           <Settings className="size-6 sm:size-8"/>
//         </button>: <></>}
//       </div>
//       {/* <div className={`flex gap-2 ${ gameStatus === "PLAYING" ? "hidden" : "flex" } ${endRef?.current?.open ? "hidden" : "flex"}`}>
//         <NewOpenent/>
//         <CopyPGN/>
//       </div> */}
//       <div className="flex gap-2">
//         <button onClick={goFirst} disabled={go === -1} className="disabled:cursor-not-allowed">
//           <ChevronsLeft className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500" color="#FFC300"/>
//         </button>
//         <button onClick={goLeft} disabled={go <= 0} className="disabled:cursor-not-allowed">
//           <ChevronLeft className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500" color="#FFC300"/>
//         </button>
//         <button onClick={goRghit} disabled={go === moves.length - 1} className="disabled:cursor-not-allowed">
//           <ChevronRight size={30} className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500" color="#FFC300"/>
//         </button>
//         <button onClick={goEnd} disabled={go === moves.length - 1} className="disabled:cursor-not-allowed">
//           <ChevronsRight className="size-8 sm:h-9 sm:w-14 border rounded-xl border-gray-500" color="#FFC300"/>
//         </button>

//         {settings? <button className="justify-center items-center" onClick={setting} hidden={gameStatus === "PLAYING"}>
//           <Settings className="size-6 sm:size-8"/>
//         </button>: <></>}
//       </div>
//     </div>
//   );
// }



import { useWebsocket } from "../../../WebSocket/websocketContext";

import { useState, useEffect } from "react";

import {Flag, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight} from "lucide-react";

import { Chess } from "chess.js";
import { useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { Settings } from "lucide-react";
import { usePlayer } from "../../../store/playerStore";
import { CopyPGN, NewOpenent } from "../dialog/endComponent";

export default function MovesAction({resignRef, goFirst, goEnd, goLeft, goRghit, endRef, settings}) {

  const fen = useBoardStore.getState().fen;
  const id = useGameStore.getState().id;
  const [canResign, setCanResign] = useState(false);
  const moves = useBoardStore(state => state.moves);
  const go = useBoardStore(state => state.go);
  const {whitePlayer, blackPlayer} = usePlayer();
  const gameStatus = useGameStore(state => state.status);
  const gameType = useGameStore(state => state.gameType);

  const isPlayer = whitePlayer.isYou || blackPlayer.isYou;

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
    Websocket.publish("/app/game/" + gameType + "/" + id + "/draw", msg);
  }

  function Resign() {
    if (!resignRef.current)
      return;
    resignRef.current.open ? resignRef.current.close() : resignRef.current.show();
  }

  function setting() {
    if (!settings.current) return;
    settings.current.open
      ? settings.current.close()
      : settings.current.show();
  }

  function Abort() {
    // intentionally empty (preserved from original)
  }


  return (
    <div className={`grid grid-flow-col h-auto border-t border-gray-700/70 bg-secondary/20 rounded-b-xl
      px-2 py-1.5 ${isPlayer && gameStatus === "PLAYING" ? "justify-between" : "justify-center"} overflow-clip`}>

      {/* Player actions */}
      <div className={`${isPlayer && gameStatus === "PLAYING" ? "flex" : "hidden"} gap-1.5 items-center`} hidden={!isPlayer}>
        <button
          className="flex justify-center items-center size-9 rounded-md bg-red-600/90 hover:bg-red-500
            active:scale-95 transition-all shadow-sm shadow-black/40"
          onClick={Resign}
          hidden={!isPlayer || gameStatus !== "PLAYING"}
          aria-label={canResign ? "Resign" : "Abort"}
        >
          { canResign ? <Flag className="size-4" /> : <X className="size-4" /> }
        </button>

        <button
          className="flex justify-center items-center size-9 rounded-md bg-bright_golden/90 hover:bg-bright_golden
            text-primary font-extrabold active:scale-95 transition-all shadow-sm shadow-black/40"
          onClick={sendDraw}
          hidden={!isPlayer || gameStatus !== "PLAYING"}
          aria-label="Offer draw"
        >
          <span className="text-lg leading-none">½</span>
        </button>

        {settings ? (
          <button className="grid place-items-center size-9 rounded-md hover:bg-secondary/60 transition-colors" onClick={setting}>
            <Settings className="size-4" />
          </button>
        ) : <></>}
      </div>

      {/* Navigation */}
      <div className="flex gap-1">
        <button onClick={goFirst} disabled={go === -1} className="disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronsLeft className="size-9 p-1.5 border rounded-md border-gray-600/70 hover:bg-secondary/60 transition-colors" color="#FFC300" />
        </button>
        <button onClick={goLeft} disabled={go <= 0} className="disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronLeft className="size-9 p-1.5 border rounded-md border-gray-600/70 hover:bg-secondary/60 transition-colors" color="#FFC300" />
        </button>
        <button onClick={goRghit} disabled={go === moves.length - 1} className="disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronRight className="size-9 p-1.5 border rounded-md border-gray-600/70 hover:bg-secondary/60 transition-colors" color="#FFC300" />
        </button>
        <button onClick={goEnd} disabled={go === moves.length - 1} className="disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronsRight className="size-9 p-1.5 border rounded-md border-gray-600/70 hover:bg-secondary/60 transition-colors" color="#FFC300" />
        </button>

        {settings ? (
          <button className="grid place-items-center size-9 rounded-md hover:bg-secondary/60 transition-colors" onClick={setting} hidden={gameStatus === "PLAYING"}>
            <Settings className="size-4" />
          </button>
        ) : <></>}
      </div>
    </div>
  );
}
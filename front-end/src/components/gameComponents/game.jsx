import Board from "./board/board";
import Players from "./players";
import { Moves } from "./moves";
import Chat from "./chat";

import {
  useState,
  createContext,
  useRef,
  useContext,
  useEffect,
} from "react";

import { useParams } from "react-router-dom";
// import drawDialog from "./dialog/drawDialog";

import { Toaster } from "sonner";
import EndDialog from "./dialog/endDialog";

import useGame from "./hooks/useGame"
import { AuthContext } from "../../App";
import { Maximize2, Repeat } from "lucide-react";
import { isTrue, setBoardPosition, setGameSetting, useGameSettingStore } from "../../store/gameSettingStore";
import startAudio from '../../assets/sounds/start.mp3'
import { useStatusStore } from "../../store/StatusStore";
import { useGameStore } from "../../store/gameStore";
import { SkeletonTheme } from 'react-loading-skeleton';
import { play } from "../../utils/audio";


export const data = {
  id: "",
  game_type: "",
  time: "",
  status: "",
  you: "",
  Wimage: "",
  Wusername: "",
  Welo: "",
  Bimage: "",
  Busername: "",
  Belo: "",
  fen: "",
  from: "",
  to: "",
  btime: "",
  wtime: "",
  whiteCapture: [],
  blackCapture: [],
  player: "",
  time: "",
  winner: "",
  san: "",
  moves: [],
  username: "",
  spectators: 0
};


export default function Game() {
  const { gameType, gameId } = useParams();
  const [full, setFull] = useState(false);
  const position = useGameSettingStore(state => state.boardPosition);
  const sound_effects = useGameSettingStore.getState().sound_effects;
  const GameStatus = useGameStore(state => state.status);


  const isWhite = position === 'black';

  const endRef = useRef(null);


  useGame(gameId, gameType, endRef);


  useEffect(() => {
    if (endRef.current?.open)
      endRef.current?.close()
    if (GameStatus === "FINISHED" || GameStatus === "DRAW" || GameStatus === "ABORTED") {
      endRef.current.open
        ? endRef.current.close()
        : endRef.current.show();
    }
  }, [GameStatus])


  useEffect(() => {
    if (isTrue(sound_effects)) {
      // const sound = new Audio(startAudio);
      // sound.play();
      play("start");
    }
  }, [])


  return (
    <>
      <SkeletonTheme baseColor="#16233e85" highlightColor="#997E25">
          <div className={`grid ${full ? "" : "xl:grid-cols-3"} bg-gradient-to-tr from-[#222e4a] to-[#121829] w-full  xl:gap-1 overflow-y-auto xl:overflow-hidden`}>
            <div className="flex justify-center items-center h-full col-span-2 ">
              <div className="border-2 border-gray-700 rounded-xl max-h-full max-w-full p-2 flex flex-col">
                <Players color={isWhite} />
                <div className="aspect-square max-h-[75svh] 2xl:max-h-[80svh] w-full mx-auto border-[1px] border-gray-500">
                  <Board />
                </div>
                <Players color={!isWhite} />
              </div>
              <div className="lg:grid items-center text-white hidden">
                <Repeat className="rotate-90 p-2 size-10" onClick={() => {
                  setBoardPosition(position === "white" ? "black" : "white");
                  // localStorage.setItem("position", position ? "black": "white");
                }} />
                <Maximize2 className="p-2 size-10" onClick={() => setFull(!full)} />
              </div>
            </div>

            {/* {full ? <></> : */}
            <div className={`w-screen xl:w-full flex-col  xl:grid-rows-2 gap-2 h-full p-2 xl:overflow-hidden
            ${full ? "hidden" : "flex xl:grid"}`}>
              <Moves endRef={endRef} key={`moves-${gameType}-${gameId}`}/>

              <Chat key={`chat-${gameType}-${gameId}`}/>
            </div>

          </div>

          {/* <DrawDialog dialogRef={dialogRef}></DrawDialog> */}
          <EndDialog endRef={endRef}></EndDialog>

      </SkeletonTheme>
    </>
  );
  
}



// import Board from "./board/board";
// import Players from "./players";
// import { Moves } from "./moves";
// import Chat from "./chat";

// import {
//   useState,
//   createContext,
//   useRef,
//   useContext,
//   useEffect,
// } from "react";

// import { useParams } from "react-router-dom";

// import { Toaster } from "sonner";
// import EndDialog from "./dialog/endDialog";

// import useGame from "./hooks/useGame"
// import { AuthContext } from "../../App";
// import { Maximize2, Repeat } from "lucide-react";
// import { isTrue, setBoardPosition, setGameSetting, useGameSettingStore } from "../../store/gameSettingStore";
// import startAudio from '../../assets/sounds/start.mp3'
// import { useStatusStore } from "../../store/StatusStore";
// import { useGameStore } from "../../store/gameStore";
// import { SkeletonTheme } from 'react-loading-skeleton';
// import { play } from "../../utils/audio";


// export const data = {
//   id: "",
//   game_type: "",
//   time: "",
//   status: "",
//   you: "",
//   Wimage: "",
//   Wusername: "",
//   Welo: "",
//   Bimage: "",
//   Busername: "",
//   Belo: "",
//   fen: "",
//   from: "",
//   to: "",
//   btime: "",
//   wtime: "",
//   whiteCapture: [],
//   blackCapture: [],
//   player: "",
//   time: "",
//   winner: "",
//   san: "",
//   moves: [],
//   username: "",
//   spectators: 0
// };


// export default function Game() {
//   const { gameType, gameId } = useParams();
//   const [full, setFull] = useState(false);
//   const position = useGameSettingStore(state => state.boardPosition);
//   const sound_effects = useGameSettingStore.getState().sound_effects;
//   const GameStatus = useGameStore(state => state.status);


//   const isWhite = position === 'black';

//   const endRef = useRef(null);


//   useGame(gameId, gameType, endRef);


//   useEffect(() => {
//     if (endRef.current?.open)
//       endRef.current?.close()
//     if (GameStatus === "FINISHED" || GameStatus === "DRAW" || GameStatus === "ABORTED") {
//       endRef.current.open
//         ? endRef.current.close()
//         : endRef.current.show();
//     }
//   }, [GameStatus])


//   useEffect(() => {
//     if (isTrue(sound_effects)) {
//       play("start");
//     }
//   }, [])


//   return (
//     <>
//       <SkeletonTheme baseColor="#16233e85" highlightColor="#997E25">
//         <div className={`w-full min-h-screen bg-gradient-to-br from-[#1a2332] via-[#222e4a] to-[#121829]
//           p-2 sm:p-3 xl:p-4 overflow-y-auto xl:overflow-hidden
//           ${full ? "" : "xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(340px,1fr)] xl:gap-4"}`}>

//           {/* ---------------- Board column ---------------- */}
//           <div className="flex justify-center items-center h-full min-h-0">
//             <div className="w-full max-w-[min(76vh,800px)] rounded-2xl border border-gray-700/60
//               bg-black/25 backdrop-blur-sm shadow-2xl shadow-black/50 p-2 flex flex-col gap-1">

//               <Players color={isWhite} />

//               <div className="aspect-square w-full rounded-lg overflow-hidden
//                 border border-gray-600/60 shadow-inner shadow-black/40 bg-[#0e1626]">
//                 <Board />
//               </div>

//               <Players color={!isWhite} />
//             </div>

//             <div className="lg:grid items-center gap-1 text-white hidden ml-2">
//               <Repeat
//                 className="rotate-90 p-2 size-10 rounded-lg cursor-pointer
//                   hover:bg-secondary/60 active:scale-95 transition-all"
//                 onClick={() => {
//                   setBoardPosition(position === "white" ? "black" : "white");
//                 }}
//               />
//               <Maximize2
//                 className="p-2 size-10 rounded-lg cursor-pointer
//                   hover:bg-secondary/60 active:scale-95 transition-all"
//                 onClick={() => setFull(!full)}
//               />
//             </div>
//           </div>

//           {/* ---------------- Side panel (Moves + Chat) ---------------- */}
//           <div className={`w-full flex flex-col min-h-0 gap-3 xl:p-0 p-2
//             ${full ? "hidden" : "flex xl:grid xl:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-3 xl:overflow-hidden"}`}>
//             <Moves endRef={endRef} />
//             <Chat />
//           </div>

//         </div>

//         <EndDialog endRef={endRef}></EndDialog>

//       </SkeletonTheme>
//     </>
//   );
// }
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
import { AuthContext } from "../../contexts/AuthContext";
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
        {/* <div className={`grid ${full ? "" : "xl:grid-cols-3"} bg-gradient-to-tr from-[#222e4a] to-[#121829] w-full  xl:gap-1 overflow-y-auto xl:overflow-hidden`}>
           */}
        <div className="h-full min-h-0 w-full min-w-0 overflow-hidden">
          <div className="h-full min-h-0 w-full min-w-0 bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans overflow-hidden">
            <div className={`h-full w-full xl:grid ${full ? "" : "xl:grid-cols-3"} xl:grid-rows-[minmax(0,1fr)] w-full xl:gap-1
                overflow-y-auto xl:overflow-hidden bg-gray-950/85 backdrop-blur-[10px]`}>

              <div className="flex justify-center items-center h-full col-span-2 ">
                <div className="border-2 border-gray-700 rounded-xl max-h-full max-w-full p-2 flex flex-col">
                  <Players color={isWhite} key={`playerB-${gameType}-${gameId}`} />
                  <div className="aspect-square max-h-[75svh] 2xl:max-h-[80svh] w-full mx-auto border-[1px] border-gray-500">
                    <Board />
                  </div>
                  <Players color={!isWhite} key={`playerA-${gameType}-${gameId}`} />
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
              <div className={`w-full grid-rows-1 block h-full flex-col xl:grid-rows-2 gap-2 p-2 xl:overflow-hidden
                  ${full ? "hidden" : " xl:grid"}`}>
                <Moves endRef={endRef} key={`moves-${gameType}-${gameId}`} />

                <Chat key={`chat-${gameType}-${gameId}`} />
              </div>

            </div>
          </div>
        </div>

        {/* <DrawDialog dialogRef={dialogRef}></DrawDialog> */}
        <EndDialog endRef={endRef} key={`end-${gameType}-${gameId}`}></EndDialog>

      </SkeletonTheme>
    </>
  );
}

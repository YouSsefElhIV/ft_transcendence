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



export const gameContext = createContext();

export default function Game() {
  const gameId = useParams();
  const [player, setPlayer] = useState(data);
  const [moves, setMoves] = useState(null);
  const { authenticated, setup, reseting } = useContext(AuthContext)
  const [full, setFull] = useState(false);
  const position = useGameSettingStore(state => state.boardPosition);
  const sound_effects = useGameSettingStore(state => state.sound_effects);
  const GameStatus = useGameStore(state => state.status);


  const isWhite = position === 'white';

  const endRef = useRef(null);
  if (GameStatus === "FINISHED" || GameStatus === "DRAW") {
    endRef.current.open
      ? endRef.current.close()
      : endRef.current.showModal();
  }

  const game = "kldsjfkldjs"
  useGame(gameId, endRef);

  useEffect(() => {
    if (isTrue(sound_effects)) {
      const sound = new Audio(startAudio);
      sound.play();
    }
  }, [])


  return (
    <>
    <SkeletonTheme baseColor="#16233e85" highlightColor="#997E25">
      <Toaster theme="dark" />
      <gameContext.Provider value={{ player, timeout: game, setPlayer, moves, setMoves }}>
        <div className={`grid ${full ? "" : "xl:grid-cols-3"} bg-gradient-to-tr from-[#222e4a] to-[#121829] w-full min-h-screen xl:h-screen xl:gap-1 overflow-hidden`}>
          <div className="flex justify-center items-center h-full col-span-2 ">
            <div className="border-2 border-gray-700 rounded-xl max-h-full max-w-full p-2 flex flex-col">
              <Players color={!isWhite} />
              <div className="aspect-square max-h-[75svh] 2xl:max-h-[85svh] w-full mx-auto border-[3px] border-white">
                <Board />
              </div>
              <Players color={isWhite} />
            </div>
            <div className="lg:grid items-center text-white hidden">
              <Repeat className="rotate-90 p-2 size-10" onClick={() => {
                setBoardPosition(position === "white" ? "black" : "white");
                // localStorage.setItem("position", position ? "black": "white");
              }} />
              <Maximize2 className="p-2 size-10" onClick={() => setFull(!full)} />
            </div>
          </div>

          {!full ? <div className="w-screen xl:w-full flex flex-col xl:grid xl:grid-rows-2 gap-2 h-full p-2 xl:overflow-hidden">
            <Moves />

            <Chat />
          </div> :
            <></>}
        </div>

        {/* <DrawDialog dialogRef={dialogRef}></DrawDialog> */}
        <EndDialog endRef={endRef}></EndDialog>
      </gameContext.Provider>

      </SkeletonTheme>
    </>
  );
}

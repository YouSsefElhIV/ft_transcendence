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
    <SkeletonTheme baseColor="#16233e85" highlightColor="#997E25">
        <div className="h-full min-h-0 w-full min-w-0 overflow-hidden">
            <div className="h-full min-h-0 w-full min-w-0 bg-[url('/src/assets/images/background.png')] bg-cover bg-center bg-fixed text-gray-100 font-sans overflow-hidden">
                
                <div className={`h-full w-full grid grid-cols-1 ${full ? "" : "xl:grid-cols-[1fr_minmax(380px,30%)]"} 
                    gap-3 p-2 overflow-y-auto xl:overflow-hidden bg-gray-950/85 backdrop-blur-[10px]`}>

                    <div className="flex justify-center items-center h-full min-h-0 min-w-0 col-span-1 p-1">
                        <div className="border-2 border-gray-700 rounded-xl h-full max-h-full w-full  p-2 flex flex-col justify-between items-center min-h-0 min-w-0">
                            
                            <div className="w-full shrink-0">
                                <Players color={isWhite} key={`playerB-${gameType}-${gameId}`} />
                            </div>

                            <div className="flex-1 min-h-0 w-full flex items-center justify-center p-1">
                                <div className="aspect-square h-full max-h-full w-auto max-w-full border-[1px] border-gray-500 flex items-center justify-center">
                                    <Board />
                                </div>
                            </div>

                            <div className="w-full shrink-0">
                                <Players color={!isWhite} key={`playerA-${gameType}-${gameId}`} />
                            </div>
                        </div>

                        <div className="lg:flex flex-col items-center justify-center text-white hidden ml-2 shrink-0">
                            <Repeat 
                                className="rotate-90 p-2 size-10 cursor-pointer hover:text-yellow-500 transition-colors" 
                                onClick={() => setBoardPosition(position === "white" ? "black" : "white")} 
                            />
                            <Maximize2 
                                className="p-2 size-10 cursor-pointer hover:text-yellow-500 transition-colors" 
                                onClick={() => setFull(!full)} 
                            />
                        </div>
                    </div>

                    <div className={`w-full min-h-0 min-w-0 gap-3 ${full ? "hidden" : "flex flex-col xl:grid xl:grid-rows-2 h-full overflow-hidden"}`}>
                        
                        {/* <div className="min-h-[200px] xl:min-h-0 min-w-0 flex-1 xl:h-full overflow-hidden border border-gray-800 rounded-lg bg-red-700"> */}
                            <Moves endRef={endRef} key={`moves-${gameType}-${gameId}`} />
                        {/* </div> */}

                        {/* <div className="min-h-[220px] xl:min-h-0 min-w-0 flex-1 xl:h-full overflow-hidden border border-gray-800 rounded-lg"> */}
                            <Chat key={`chat-${gameType}-${gameId}`} />
                        {/* </div> */}

                    </div>

                </div>
            </div>
        </div>

        <EndDialog endRef={endRef} key={`end-${gameType}-${gameId}`} />
    </SkeletonTheme>
);
}

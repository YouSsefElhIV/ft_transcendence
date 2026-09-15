import Board from "./board/board";
import Players from "./players";
import { Moves } from "./moves";
import Chat from "./chat";

import {
  useState,
  createContext,
  useRef,
  useContext,
} from "react";

import { useParams } from "react-router-dom";
// import drawDialog from "./dialog/drawDialog";

import { Toaster } from "sonner";
import EndDialog from "./dialog/endDialog";

import { usePlayer } from "../../store/playerStore"
import useGame from "./hooks/useGame"
import { AuthContext } from "../../App";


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


  

  const {whitePlayer} = usePlayer();

  const endRef = useRef(null);

  useGame(gameId, endRef);

  const game = "kldsjfkldjs"
  // const color = player.you;
  // let opTime;
  // let myTime;
  // if (color === "black") {
  //   opTime = Wtime;
  //   myTime = Btime;
  // } else {
  //   opTime = Btime;
  //   myTime = Wtime;
  // }

  


  return (
    <>
      <Toaster theme="dark" />
      <gameContext.Provider value={{ player, timeout : game, setPlayer, moves, setMoves }}>
        <div className="grid xl:grid-cols-3 bg-gradient-to-tr from-[#222e4a] to-[#121829] w-full min-h-screen xl:h-screen xl:gap-1 overflow-hidden">
          <div className="flex justify-center items-center h-full col-span-2">
            <div className="border-2 border-gray-700 rounded-xl max-h-full max-w-full p-2 flex flex-col">
              <Players color={!whitePlayer.isYou}/>
              <div className="aspect-square max-h-[70svh] w-full mx-auto">
                <Board/>
              </div>
              <Players color={whitePlayer.isYou}/>
            </div>
          </div>

          <div className="w-screen xl:w-full flex flex-col xl:grid xl:grid-rows-2 gap-2 h-full p-2 xl:overflow-hidden">
            <Moves/>

            <Chat/>
          </div>
        </div>

        {/* <DrawDialog dialogRef={dialogRef}></DrawDialog> */}
        <EndDialog endRef={endRef}></EndDialog>
      </gameContext.Provider>
    </>
  );
}

import { useEffect, useState } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { useNavigate } from "react-router-dom";
import { resetBoard, setBoard, useBoardStore } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { ChessKing, ChessQueen, Download, Medal, ScanSearch, Shuffle, Clipboard, Swords, X, Eye, RotateCcw, Ban, Plus } from "lucide-react";
import { useGetOnline } from "../../PlayerComponents/PlayerImage";
import { usePlayer } from "../../../store/playerStore";
import { resetNotification, useNotificationStore } from "../../../store/notificationStore";
import PlayerCard from "../../PlayerComponents/PlayerCard";
import { CopyPGN, NewOpenent } from "./endComponent";
import MatchmakingListener, { cancelMatchmaking, joinMatchmaking } from "../../../WebSocket/matchMaking";
import { toast } from "sonner";


function renderRatingChange(player, winner) {
  if (!winner) {
    if (Number(player.draw) > 0)
      return <p className="text-bright_golden text-sm font-mono pl-1">▲ +{player.draw}</p>
    else if (Number(player.draw) < 0)
      return <p className="text-error_text text-sm font-mono pl-1">▼ {player.draw}</p>;
    return <p className="text-bright_golden text-sm font-mono pl-1">+0</p>;
  }

  if (player.username === winner) {
    return <p className="text-bright_golden text-sm font-mono pl-1">▲ +{player.win}</p>;
  }


  return <p className="text-error_text text-sm font-mono pl-1">▼ {player.los}</p>;
};


export default function EndDialog({ endRef }) {

  const { Websocket, connect } = useWebsocket();
  const nav = useNavigate();
  const GameStatus = useGameStore.getState().status;
  const GameMessage = useGameStore.getState().message;
  const { whitePlayer, blackPlayer } = usePlayer.getState();
  // const whiteTime = useBoardStore(state => state.whiteTime);
  // const blackTime = useBoardStore(state => state.blackTime);
  const whiteTime = useBoardStore.getState().whiteTime;
  const blackTime = useBoardStore.getState().blackTime;

  // const winner = useGameStore(state => state.winner);
  const fen = useBoardStore.getState().fen;
  const gameType = useGameStore.getState().gameType;
  const [search, setSearch] = useState(false);
  const type = useNotificationStore.getState().type;
  const opponentUsername = whitePlayer.isYou
    ? blackPlayer.username
    : blackPlayer.isYou
      ? whitePlayer.username
      : null;
  const opponentOnline = useGetOnline(opponentUsername);

  // useEffect(() => {

  //   if (whitePlayer.isYou || blackPlayer.isYou) {
  //     if (whitePlayer.isYou)
  //       setOpponentOnline(useGetOnline(blackPlayer.username));
  //     else {
  //       setOpponentOnline(useGetOnline(whitePlayer.username));
  //     }
  //   }
  // }, [connect])

  console.log(GameStatus);


  function review() {
    endRef.current?.close();
    resetBoard();
  }
  useEffect(() => {
    if (type === "reject")
      setSearch(!search);
    resetNotification();
  }, [type])



  /*
    * - function for rematch if the client is 
    * a player in this game if not change it to
    * get random game to watch it
  */

  function RematchSpectate() {
    if (whitePlayer.isYou || blackPlayer.isYou) {
      // matchMicking(Websocket, connect, nav, gameType);
      if (!connect)
        return;
      if (!search) {
        Websocket.publish("/app/notification", {
          type: "match",
          user: whitePlayer.isYou ? blackPlayer.username : whitePlayer.username,
          gameType: gameType
        });
      }
      else {
        //  send message via websocket and remove player from redis for waiting player to accept !!!!!
      }
      setSearch(!search);
    }
  }

  function close() {
    endRef.current?.close()
    if (GameStatus === "ABORTED")
      nav('/home')
  }
  console.log(whitePlayer);
  console.log(blackPlayer);

  return (
    <dialog
      ref={endRef}
      className="bg-primary text-white rounded-xl z-50 p-2 m-auto w-full lg:w-fit fixed top-1/2 bottom-1/2"
    >
      {/* <Toaster position="top-center" richColors /> */}
      <div className="flex flex-col justify-center items-center ">
        <div className="flex p-2 justify-between items-center w-full">
          <div className="w-14 h-12 rounded-xl flex items-center justify-center">
            {/* <Medal color="#FFC300" size={40} /> */}
            {GameStatus === "ABORTED" ? <>
              <Ban color="#FFC300" size={45} strokeWidth={3} />
            </> : <>
              <ChessKing color="#FFC300" size={45} />
            </>}
            {/* <ChessKing color="#FFC300" size={45} /> */}
            {/* <ChessQueen size={50} color="#FFC300" /> */}

          </div>
          <div className="w-full pl-1">

            {GameStatus === "ABORTED" ? <>
              <h2 className="text-xl font-bold">The Game Aborted !</h2>
              <p className="font-mono">The game end before started</p>
            </> : <>
              <h2 className="text-xl font-bold">THE GAME END</h2>
              <p className="font-mono">{`${GameMessage}`}</p>
            </>}

            {/* <h2 className="text-xl font-bold">THE GAME END</h2>
            <p className="font-mono">{`${GameMessage}`}</p> */}
          </div>
          <div onClick={close}>
            <X color="#FFC300" />
          </div>
        </div>

        <div className="w-full">
          <div className="md:flex md:justify-between md:items-center">
            {/* Player 1 */}
            <PlayerCard Player={whitePlayer} time={whiteTime} />


            <div className="flex justify-center items-center md:flex-col">
              <div className="h-px w-1/2 bg-bright_golden md:h-16 md:w-px"></div>
              <div className="w-8 h-8 rounded-full flex justify-center items-center md:grid">VS</div>
              <div className="h-px w-1/2 bg-bright_golden md:h-16 md:w-px"></div>
            </div>
            {/* Player 2 */}
            <PlayerCard Player={blackPlayer} time={blackTime} />
          </div>

        </div>
        <div className="w-full p-2 md:flex justify-between items-center md:gap-14">

          {GameStatus === "ABORTED" ? <>
            <div className="w-full flex justify-center items-center size-9">
              <div role="button"
                className="p-2 flex justify-center items-center gap-1 bg-bright_golden text-primary w-full h-10 rounded-md md:text-center hover:bg-primary hover:text-bright_golden"
                // onClick={() =>  matchMicking(Websocket, connect, nav, gameType)}
                onClick={() => {
                  if (search) {
                    cancelMatchmaking(Websocket, connect, gameType);
                    toast.info("The search was cancled");
                  } else {
                    joinMatchmaking(Websocket, connect, gameType);
                  }
                  setSearch(!search)
                }}
              >
                {search ? <>
                  <X />
                  <p className="font-medium">Cancel</p>
                </> : <>
                  <Plus strokeWidth={3} />
                  <p className="font-semibold">New Game ({gameType})</p>
                </>}
              </div>
            </div>
          </> : <>
            <div className="flex justify-center items-center gap-2 p-1">
              <div className="p-2 flex justify-center items-center gap-1 bg-hover_border w-full h-10 rounded-md md:text-center hover:bg-primary"
                onClick={review}
                role="button"
              >
                <ScanSearch color="#FFC300" size={30} />
                <p className="">Game Review</p>
              </div>
              <CopyPGN />
            </div>

            <div className="flex justify-center items-center gap-2 p-1 ">
              {/* <div className="p-2 flex justify-center items-center gap-1 bg-hover_border w-full h-10 rounded-md md:text-center hover:bg-primary" role="button">
                <>
                  <Shuffle color="#FFC300" />
                  <p className="font-medium">New Opponent</p>
                </>

              </div> */}
              <NewOpenent />
              <button className={` disabled:cursor-not-allowed disabled:bg-bright_golden disabled:text-black disabled:opacity-40 p-2 flex justify-center items-center gap-1 bg-bright_golden text-primary w-full h-10 rounded-md md:text-center hover:bg-primary hover:text-bright_golden`}
                role="button"
                onClick={RematchSpectate}
                disabled={!opponentOnline}

              >
                {whitePlayer.isYou || blackPlayer.isYou ?

                  (
                    search ? <>
                      <X />
                      <p className="font-medium">Cancel</p>
                    </> :
                      <>
                        <Swords />
                        <p className="font-medium">Rematch</p>
                      </>) :
                  <>
                    <Eye />
                    <p className="font-medium">Spectate</p>
                  </>}

              </button>
            </div>
          </>}

        </div>
      </div>
    </dialog>
  );
}

//<Shuffle size={76} color="#FFC300" />
// <ChessKing size={76} color="#FFC300" />
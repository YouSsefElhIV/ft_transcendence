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

  const { Websocket, connect, session } = useWebsocket();
  const nav = useNavigate();
  const GameStatus = useGameStore.getState().status;
  const GameMessage = useGameStore.getState().message;
  const { whitePlayer, blackPlayer } = usePlayer.getState();

  const whiteTime = useBoardStore.getState().whiteTime;
  const blackTime = useBoardStore.getState().blackTime;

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
  const baseTime = useGameStore(state => state.baseTime);
  const additionTime = useGameStore(state => state.additionTime);
  const isPlayer = whitePlayer.isYou || blackPlayer.isYou;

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

  function RematchSpectate() {
    if (whitePlayer.isYou || blackPlayer.isYou) {
      if (!connect)
        return;
      if (!search) {
        Websocket.publish("/app/notification", {
          type: "match",
          user: whitePlayer.isYou ? blackPlayer.username : whitePlayer.username,
          gameType: gameType,
          baseTime: baseTime,
          additionTime: additionTime
        });
      }
      else {
        Websocket.publish("/app/notification", {
          type: "cancel",
          user: whitePlayer.isYou ? blackPlayer.username : whitePlayer.username,
          gameType: gameType,

        })
      }
      setSearch(!search);
    }
  }

  function close() {
    endRef.current?.close()
    if (GameStatus === "ABORTED")
      nav('/home')
  }

  return (
    <dialog
      ref={endRef}
      className="w-[95%] xl:inset-0 2xl:w-1/2 m-auto bg-gray-950 text-gray-100
        rounded-2xl  border border-amber-500/30 shadow-2xl shadow-black/90 backdrop:bg-black/80
        backdrop:backdrop-blur-md p-0 focus:outline-none max-h-screen overflow-auto"
    >
      <div className="flex flex-col bg-gray-950/90 backdrop-blur-md">
        {/* Header */}
        <div className="top-0 z-10 flex justify-between items-center gap-3 px-5 py-4 bg-gray-900/80 border-b border-gray-800/80">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="shrink-0 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              {GameStatus === "ABORTED"
                ? <Ban className="text-amber-400 size-7" strokeWidth={2.5} />
                : <ChessKing className="text-amber-400 size-7" strokeWidth={2} />}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white truncate">
                {GameStatus === "ABORTED" ? "The Game Aborted!" : "THE GAME END"}
              </h2>
              <p className="font-mono text-xs sm:text-sm text-gray-400 truncate mt-0.5">
                {GameStatus === "ABORTED" ? "The game ended before started" : GameMessage}
              </p>
            </div>
          </div>
          <button
            onClick={close}
            className="shrink-0 p-2 rounded-xl bg-gray-800/60 hover:bg-gray-800 border border-gray-700/50 text-gray-400 hover:text-amber-400 transition-all active:scale-95 flex items-center justify-center"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          <div className="bg-gray-900/50 border border-gray-800/80 rounded-2xl p-3 sm:p-5 flex flex-col md:flex-row md:justify-center md:items-center gap-3 md:gap-2">
            <div className="w-full md:flex-1 min-w-0">
              <PlayerCard Player={whitePlayer} time={whiteTime} />
            </div>

            <div className="flex md:flex-col justify-center items-center gap-2 md:gap-1 py-1 md:py-0 shrink-0">
              <div className="h-px w-1/3 md:h-10 md:w-px bg-gradient-to-r md:bg-gradient-to-b from-transparent via-amber-500/40 to-transparent" />
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-950 border border-amber-500/40 flex justify-center items-center text-xs font-black text-amber-400 shadow-inner tracking-wider shrink-0">
                VS
              </div>
              <div className="h-px w-1/3 md:h-10 md:w-px bg-gradient-to-r md:bg-gradient-to-b from-transparent via-amber-500/40 to-transparent" />
            </div>

            <div className="w-full md:flex-1 min-w-0">
              <PlayerCard Player={blackPlayer} time={blackTime} />
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-5 pt-0 bg-gray-950/60">
          {GameStatus === "ABORTED" ? (
            <div
              role="button"
              className="p-3 flex justify-center items-center gap-2 w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-sm tracking-wide transition-all cursor-pointer shadow-lg shadow-amber-500/10 active:scale-[0.98]"
              onClick={() => {
                if (search) {
                  cancelMatchmaking(Websocket, connect, gameType, Number(Number(baseTime) / 1000), additionTime);
                } else {
                  joinMatchmaking(Websocket, connect, gameType, Number(Number(baseTime) / 1000), additionTime);
                }
                setSearch(!search)
              }}
            >
              {search
                ? <><X size={18} /><p>Cancel Search</p></>
                : <><Plus size={18} strokeWidth={3} /><p>New Game ({gameType})</p></>}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  role="button"
                  className="p-2.5 flex justify-center items-center gap-2 w-full h-11 rounded-xl bg-gray-900/80 hover:bg-gray-800 border border-gray-800 hover:border-amber-500/40 text-gray-200 transition-all cursor-pointer shadow-sm active:scale-[0.98]"
                  onClick={review}
                >
                  <ScanSearch className="text-amber-400" size={18} />
                  <p className="text-xs sm:text-sm font-semibold">Game Review</p>
                </div>
                <div className="w-full">
                  <CopyPGN />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="w-full">
                  <NewOpenent search={search} />
                </div>
                <button
                  onClick={RematchSpectate}
                  disabled={!opponentOnline}
                  hidden={!isPlayer}
                  className="disabled:cursor-not-allowed disabled:opacity-40 p-2.5 flex justify-center items-center gap-2 w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-amber-500/10 active:scale-[0.98]"
                >
                  {isPlayer
                    ? (search
                      ? <><X size={18} /><p className="truncate">Cancel</p></>
                      : <><Swords size={18} /><p className="truncate">Rematch</p></>)
                    : <><Eye size={18} /><p className="truncate">Spectate</p></>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
  
}
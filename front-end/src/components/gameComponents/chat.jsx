import { useEffect, useRef, useState } from "react"
import { MoveList } from "./moves";
import MovesAction from "./Moves/MovesAction";
import ResignDialog from "./dialog/resignDialog";
import { useMovesHook } from "./hooks/useMoves";

import Input from "./chat/Input";
import useInput from "./hooks/useInput";
import { Check, Eye, Satellite } from "lucide-react";
import { useGameStore } from "../../store/gameStore";
import { usePlayer } from "../../store/playerStore";
import { useStatusStore } from "../../store/StatusStore";
import { Settings } from "lucide-react";
import SettingsDialog from "./dialog/settingsDialog";
import { useBoardStore } from "../../store/boardStore";
import axios from "axios";
import dayjs from "dayjs"
import relativeTime from 'dayjs/plugin/relativeTime';
import { isTrue } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";

dayjs.extend(relativeTime)

export function GetTimeByDayjs({ time }) {
  const [ageGo, setAgeGo] = useState(dayjs(time).fromNow())

  useEffect(() => {
    setAgeGo(dayjs(time).fromNow());
    const inter = setInterval(() => {
      setAgeGo(dayjs(time).fromNow());
    }, 60000);
    return () => clearInterval(inter);
  }, [time])

  return (<>{ageGo}</>);
}

export function GetTimeForChat({ time }) {

  const res = dayjs(time).format("HH:mm")

  return (<>{res}</>)
}


export default function Chat() {

  const [spectMsg, setSpectMsg] = useState([]);
  const [show, setShow] = useState(0);
  const id = useGameStore(state => state.id);
  const { whitePlayer, blackPlayer } = usePlayer();
  const spectators = useGameStore(state => state.spectators);
  const Message = usePlayer(state => state.message);
  const status = useStatusStore(state => state.status);
  const settingRef = useRef(null);
  const GameStatus = useGameStore(state => state.status);
  const gameType = useGameStore(state => state.gameType);
  const [msg, setMsg] = useState([]);
  const resignRef = useRef(null);
  let gameOver = false;
  let spec;

  const [remindToAbort, setRemindToAbort] = useState(30);


  console.log(id);



  if (spectators >= 1000) {
    spec = spectators / 1000 + "K";
  }
  else
    spec = Number(spectators);

  const { message, prvMsg } = useInput("/topic/game/" + gameType + "/" + id + "/chat");

  if (GameStatus === "FINISHED" || GameStatus === "DRAW") {
    gameOver = true;
  }



  const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();

  let showPrivate = false;
  if (!whitePlayer.isYou && !blackPlayer.isYou) {
    showPrivate = true;
  }
  else if (gameOver)
    showPrivate = true;



  // function getSpectetorsMsg() {
  //   if (spectMsg == null || spectMsg.length === 0)
  //     return;
  //   const result = spectMsg.map((value, index) => {
  //     if (value == null)
  //       return null;

  //     let position = ""
  //     let round = "rounded-r-xl"

  //     if (value.username == username) {
  //       position = "items-end"
  //       round = "rounded-l-xl rounded-br-xl"
  //     }

  //     return (
  //       <div key={index} className="flex gap-2 items-start text-sm leading-relaxed py-0.5">
  //         <p className="font-semibold shrink-0 flex-none text-bright_golden/90">{value.username}:</p>
  //         <p className="break-words whitespace-pre-wrap flex-auto text-text_primary">{value.message}</p>
  //       </div>
  //     )
  //   })
  //   return result;

  // }



  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    function handleChange(e) {
      if (e.matches) {
        setShow(0);
      }
    }
    handleChange(media);
    media.addEventListener("change", handleChange);
    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);




  useEffect(() => {
    if (status === "autoAbort" && remindToAbort > 0) {
      const timer = setInterval(() => {
        if (remindToAbort > 0)
          setRemindToAbort(prev => prev - 1);
      }, 1000);
      if (remindToAbort < 0)
        clearInterval(timer);

      return () => { clearInterval(timer) }
    }
  }, [status, gameOver])


  return (
    <div className="flex flex-col border-2 border-gray-700/70 rounded-xl text-white xl:h-full h-full
      bg-black/25 min-h-0 overflow-hidden">

      {/* Tabs */}
      <div className="w-full flex items-center justify-between gap-2 px-2 py-1.5
        border-b border-gray-700/70 bg-secondary/30 flex-shrink-0">
        <div className="flex flex-1 items-center gap-1">
          <button
            className={`px-3 py-1 text-sm rounded-md transition-colors
              ${show === 0 ? "font-semibold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-text_primary"}`}
            onClick={() => { setShow(0) }}>
            Chat
          </button>
          <button
            className={`px-3 py-1 text-sm rounded-md transition-colors
              ${show === 1 ? "font-semibold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-text_primary"}
              ${showPrivate ? "" : "hidden"}`}
            onClick={() => { setShow(1) }}>
            Spectators
          </button>
          <button
            className={`xl:hidden px-3 py-1 text-sm rounded-md transition-colors
              ${show === 2 ? "font-semibold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-text_primary"}`}
            onClick={() => { setShow(2) }}>
            Moves
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary/40 text-text_secondary">
          <Eye className="size-3.5" />
          <span className="text-xs font-medium tabular-nums">{spectators ? spec : "0"}</span>
        </div>
      </div>

      {/* Messages */}
      <div
        className="w-full min-h-0 flex-1 px-3 py-2 flex flex-col gap-2
          overflow-y-auto scrollbar-thin scrollbar-thumb-golden/50 scrollbar-track-transparent"
      >
        <h5 className="text-xs font-semibold tracking-wide text-text_secondary/80 uppercase">
          {GameStatus !== "PLAYING" ? `This game is ${GameStatus}` : "New game"}
        </h5>

        {status == "autoAbort" && !gameOver && (
          <p className="font-mono text-yellow-400 text-xs animate-pulse">
            Auto abort in {remindToAbort}s
          </p>
        )}

        {Message}
        <div className={show === 0 ? "flex flex-col min-h-0 flex-1" : "hidden"}>
          <PlayersChat msg={msg} setMsg={setMsg} id={id} gameType={gameType} />
        </div>

        <div className={show === 1 ? "flex flex-col min-h-0 flex-1" : "hidden"}>
          <SpectatorsChat spectMsg={spectMsg} setSpectMsg={setSpectMsg} id={id} gameType={gameType} />
        </div>



        <div className={show === 2 ? "flex flex-col min-h-0 flex-1" : "hidden"}>
          <div className="flex justify-center items-center gap-3 my-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
            <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Moves</p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
          </div>
          <MoveList />
        </div>
      </div>

      {show === 0 && (whitePlayer.isYou || blackPlayer.isYou) ? (
        <Input setMsg={setMsg} destination={"/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />
      ) : ("")}

      {show === 1 ? (
        <Input setMsg={setMsg} destination={"/private/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />
      ) : ("")}

      {show === 2 ? (
        <MovesAction
          resignRef={resignRef}
          goFirst={goFirst}
          goEnd={goEnd}
          goLeft={goLeft}
          goRghit={goRghit}
          settings={settingRef}
        />
      ) : ("")}

      <ResignDialog resignRef={resignRef} key={`Resign-${gameType}-${id}`} ></ResignDialog>
      <SettingsDialog settingRef={settingRef} key={`Settings-${gameType}-${id}`}></SettingsDialog>
    </div>
  )
}



function PlayersChat({ msg, setMsg, id, gameType }) {
  const [chatNumber, setChatNumber] = useState(0);
  const [isLast, setIsLast] = useState(false);
  const [loding, setLoding] = useState(true);
  const chatRef = useRef(null);

  const { message } = useInput("/topic/game/" + gameType + "/" + id + "/chat");

  useEffect(() => {
    if (!id)
      return;
    const chat = async (chatNumber) => {
      setLoding(true);
      try {
        const res = await api.get(`/v1/game/${gameType}/${id}/chat?page=${chatNumber}`);
        if (res.status === 204)
          return;

        for (let m of res.data?.message ?? []) {
          if (m.type === "game") {
            setMsg(prev => [...prev, m]);
          }
        }
        setIsLast(isTrue(res.data.isLast));
        setLoding(false);
      }
      catch (e) {
        toast.error(e.message);
      }
    }
    if (!isLast)
      chat(chatNumber);

  }, [id, chatNumber, gameType])

  useEffect(() => {
    setMsg(prev => [...prev, message]);

  }, [message])

  useEffect(() => {
    if (!chatRef.current)
      return;
    chatRef.current?.lastElementChild?.scrollIntoView();
  }, [message])

  return (
    <>
      <div className="flex justify-center items-center gap-3 my-1">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
        <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Chat</p>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col"
        ref={chatRef}
        onScroll={(e) => {
          const { scrollHeight, scrollTop, clientHeight } = e.target;

          if (scrollHeight - scrollTop <= clientHeight + 1 && !loding && !isLast) {
            const newEle = document.createElement('h6');
            if (!isLast) {
              newEle.textContent = "LODING ..........";
              newEle.className = "font-bold bg-red-600 text-center";
              setChatNumber((prev) => prev + 1);
            }
            else if (isLast) {
              newEle.textContent = " END ";
              newEle.className = "font-bold bg-red-600 text-center";
            }
          }
        }}>
        {/* {getMsgs()} */}
        <GetMsgs msg={msg} />
      </div>
    </>
  )
}


function SpectatorsChat({ spectMsg, setSpectMsg, id, gameType }) {
  const [chatNumber, setChatNumber] = useState(0);
  const [isLast, setIsLast] = useState(false);
  const [loding, setLoding] = useState(true);
  const spectRef = useRef(null);

  const { prvMsg } = useInput("/topic/game/" + gameType + "/" + id + "/chat");

  useEffect(() => {
    if (!id)
      return;
    const chat = async (chatNumber) => {
      setLoding(true);
      try {
        const res = await api.get(`/v1/game/${gameType}/${id}/spectator/chat?page=${chatNumber}`);
        if (res.status === 204)
          return;

        for (let m of res.data?.message ?? []) {
          if (m.type === "spectators") {
            setSpectMsg(prev => [...prev, m]);
          }
        }
        setIsLast(isTrue(res.data.isLast));
        setLoding(false);
      }
      catch (e) {
        toast.error(e.message);
      }
    }
    if (!isLast)
      chat(chatNumber);

  }, [id, chatNumber, gameType])

  useEffect(() => {
    setSpectMsg(prev => [...prev, prvMsg]);

  }, [prvMsg, isLast, gameType, id])

  useEffect(() => {
    if (!spectRef.current)
      return;
    spectRef.current?.lastElementChild?.scrollIntoView();
  }, [prvMsg])

  return (
    <>
      <div className="flex justify-center items-center gap-3 my-1">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
        <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Spectators</p>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col"
        ref={spectRef}
        onScroll={(e) => {
          const { scrollHeight, scrollTop, clientHeight } = e.target;

          if (scrollHeight - scrollTop <= clientHeight + 1) {
            const newEle = document.createElement('h6');
            if (!isLast) {
              newEle.textContent = "LODING ..........";
              newEle.className = "font-bold bg-red-600 text-center";
              setChatNumber((prev) => prev + 1);
            }
            else if (isLast) {
              newEle.textContent = " END ";
              newEle.className = "font-bold bg-red-600 text-center";
            }
          }
        }}>
        <GetMsgs msg={spectMsg} />
      </div>
    </>
  )
}


function GetMsgs({ msg }) {
  const username = usePlayer(state => state.username);
  if (msg == null)
    return null;
  const result = msg.map((value, index) => {
    if (value == null)
      return null;

    let position = ""
    let round = "rounded-r-xl"

    if (value.username == username) {
      position = "items-end"
      round = "rounded-l-xl rounded-br-xl"
    }

    return (
      <div key={index} className="flex gap-2 items-start text-sm leading-relaxed py-0.5">
        <p className="font-semibold shrink-0 flex-none text-bright_golden/90">{value.username}:</p>
        <p className="break-words whitespace-pre-wrap flex-auto text-text_primary">{value.message}</p>
      </div>
    )
  })
  return result;
}
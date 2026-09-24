import { useContext, useEffect, useRef, useState } from "react"
import { MoveList } from "./moves";
import { gameContext } from "./game";
import MovesAction from "./Moves/MovesAction";
import ResignDialog from "./dialog/resignDialog";
import { useMovesHook } from "./hooks/useMoves";

import Input from "./chat/Input";
import useInput from "./hooks/useInput";
import { Eye, Satellite } from "lucide-react";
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

dayjs.extend(relativeTime)

function GetTimeByDayjs({ time }) {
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


export default function Chat() {

  const [msg, setMsg] = useState([]);
  const [show, setShow] = useState(0);
  const id = useGameStore(state => state.id);
  const { whitePlayer, blackPlayer, username } = usePlayer();
  const spectators = useGameStore(state => state.spectators);
  const Message = usePlayer(state => state.message);
  const status = useStatusStore(state => state.status);
  const settingRef = useRef(null);
  const GameStatus = useGameStore(state => state.status);
  let gameOver = false;

  const remindToAbort = useStatusStore(state => state.time);

  // -----------------------[ Pagination HOOKS ]-----------------------

  const [pageNumber, setPageNumber] = useState(0);
  const [isLast, setIsLast] = useState(false);
  const [loding, setLoding] = useState(true);

  // -----------------------[ End Pagination HOOKS ]-------------------

  // -----------------------[ Pagination code ]------------------------
  useEffect(() => {
    if (!id)
      return;
    const chat = async (pageNumber) => {
      setLoding(true);
      try {
        const res = await axios.get(`http://localhost:8080/api/v1/game/${id}/chat?pageNumber=${pageNumber}`,
          {
            withCredentials: true,
          }
        );

        console.log(res.data);
        console.log(res.data.message);
        setMsg(prev => [...prev, ...res.data.message]);
        setIsLast(isTrue(res.data.isLast));
        setLoding(false);
      }
      catch (e) {
        console.log(e);
      }
    }
    if (!isLast)
      chat(pageNumber);

  }, [id, pageNumber])
  // -----------------------[ End Pagination code ]--------------------


  const { message } = useInput("/topic/" + id + "/chat");
  if (GameStatus === "FINISHED" || GameStatus === "DRAW") {
    gameOver = true;
  }

  useEffect(() => {
    if (isLast)
      setMsg(prev => [...prev, message]);

  }, [message, isLast])

  const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();

  let showPrivate = false;

  if (!whitePlayer.isYou && !blackPlayer.isYou)
    showPrivate = true;

  const resignRef = useRef(null);
  const scrollRef = useRef(null);


  function getMsgs() {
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
        <div key={index} className={`text-cyan-50 flex flex-col gap-2 ${position}`}>
          <h5>{value.username}</h5>
          <p className={`p-2 bg-gray-600 ${round} rounded-bl-xl w-fit pr-4 `}>{value.message}</p>
          {/* <small className="text-[10px] text-gray-400">{getTimeByDayjs(value.time)</small> */}
          <small className="text-[10px] text-gray-400 "><GetTimeByDayjs time={value.time}></GetTimeByDayjs></small>
        </div>
      )
    })
    return result;
  }

  useEffect(() => {
    scrollRef.current?.lastElementChild?.scrollIntoView();
  }, [message])

  const getScroll = (e) => {
    const target = e.target;
    // if (isLast)
    //   return;

    // console.log("scrollHeight is => " + target.scrollHeight);
    // console.log("clientHeight is => " + target.clientHeight);
    // console.log("scrollTop is => " + target.scrollTop);

    if (target.scrollHeight <= target.clientHeight + target.scrollTop + 1) {
      console.log("I GET THE END !!!!!");
      const newEle = document.createElement('h6');
      console.log(isLast)
      console.log(loding)
      if (!isLast) {
        newEle.textContent = "LODING ..........";
        newEle.className = "font-bold bg-red-600 text-center";
        // target.appendChild(newEle);
        // setLoding(false);
        setPageNumber((prev) => prev + 1);
      }
      else if (isLast) {
        newEle.textContent = " END ";
        newEle.className = "font-bold bg-red-600 text-center";
        // target.appendChild(newEle);
      }
    }
  }


  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");

    function handleChange(e) {
      if (e.matches) {
        // xl and larger
        setShow(0);
      }
    }

    handleChange(media);

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);

  function setting() {
    if (!settingRef.current) return;
    settingRef.current.open
      ? settingRef.current.close()
      : settingRef.current.showModal();
  }



  return (
    <div className="flex flex-col border-2 border-gray-700 rounded-xl text-white xl:h-full h-screen">
      {/* border-2 border-gray-700 rounded-xl */}
      <div className="w-full flex items-center justify-evenly relative p-2">
        <div className="w-full flex flex-1 justify-around">
          <button className={`p-1 ${show === 0 ? "font-bold" : "text-[#B8C0CC]"}`} onClick={() => { setShow(0) }}>Chat</button>
          <button className={`overflow-hidden p-1 ${show === 1 ? "font-bold " : "text-[#B8C0CC]"} ${showPrivate ? "" : "hidden"}`} onClick={() => { setShow(1) }}>Private Chat</button>
          <button className={`xl:hidden p-1 ${show === 2 ? "font-bold" : "text-[#B8C0CC]"}`} onClick={() => { setShow(2) }}>Moves</button>
        </div>
        <div className="w-16 flex justify-between">
          <Eye />
          <p className="font-light pr-6">{spectators ? spectators : "0"}</p>
        </div>


        <hr className="h-1 w-full bg-neutral-quaternary border-0 bg-gray-700 absolute bottom-0" />
      </div>



      <div ref={scrollRef}
        onScroll={getScroll}
        className="w-full min-h-0 flex-1 p-2 overflow-y-scroll flex flex-col gap-2 scrollbar scrollbar-thumb-sky-700 scrollbar-track-sky-100">
        {/* {getMsgs()} */}

        <h5 className=" font-semibold">{GameStatus !== "PLAYING" ? `This Game is ` + GameStatus : "New Game Start"}</h5>
        <p className="font-sans text-yellow-500 hidden sm:text-l sm:flex">{status == "autoAbort" && !gameOver && `Auto abort in ${remindToAbort}s`}</p>
        {Message}
        {show === 0 ? (
          getMsgs()
        ) : (
          ""
        )}
        {
          show === 1 ? (
            getMsgs()
          ) : ("")
        }
        {
          show === 2 ? (
            <MoveList />
          ) : ("")
        }
      </div>

      {show === 0 ? (

        <Input setMsg={setMsg} destination={"/topic/" + id + "/chat"} source={"/app/" + id + "/chat"} />
      ) : ("")}
      {show === 1 ? (<Input setMsg={setMsg} destination={"/private/topic/" + id + "/chat"} source={"/app/" + id + "/privet/chat"} />) : ("")}
      {show === 2 ? (<MovesAction
        resignRef={resignRef}
        goFirst={goFirst}
        goEnd={goEnd}
        goLeft={goLeft}
        goRghit={goRghit}
        settings={settingRef}
      />) : ("")}

      <ResignDialog resignRef={resignRef}></ResignDialog>
      <SettingsDialog settingRef={settingRef}></SettingsDialog>
    </div>
  )
}
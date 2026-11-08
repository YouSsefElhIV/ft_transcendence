// import { useEffect, useRef, useState } from "react"
// import { MoveList } from "./moves";
// import MovesAction from "./Moves/MovesAction";
// import ResignDialog from "./dialog/resignDialog";
// import { useMovesHook } from "./hooks/useMoves";

// import Input from "./chat/Input";
// import useInput from "./hooks/useInput";
// import { Check, Eye, Satellite } from "lucide-react";
// import { useGameStore } from "../../store/gameStore";
// import { usePlayer } from "../../store/playerStore";
// import { useStatusStore } from "../../store/StatusStore";
// import { Settings } from "lucide-react";
// import SettingsDialog from "./dialog/settingsDialog";
// import { useBoardStore } from "../../store/boardStore";
// import axios from "axios";
// import dayjs from "dayjs"
// import relativeTime from 'dayjs/plugin/relativeTime';
// import { isTrue } from "../../store/gameSettingStore";
// import api from "../AuthComponents/axiosInstance";

// dayjs.extend(relativeTime)

// export function GetTimeByDayjs({ time }) {
//   const [ageGo, setAgeGo] = useState(dayjs(time).fromNow())


//   useEffect(() => {
//     setAgeGo(dayjs(time).fromNow());

//     const inter = setInterval(() => {
//       setAgeGo(dayjs(time).fromNow());
//     }, 60000);

//     return () => clearInterval(inter);
//   }, [time])

//   return (<>{ageGo}</>);
// }


// export default function Chat() {

//   const [msg, setMsg] = useState([]);
//   const [spectMsg, setSpectMsg] = useState([]);
//   const [show, setShow] = useState(0);
//   const id = useGameStore(state => state.id);
//   const { whitePlayer, blackPlayer, username } = usePlayer();
//   const spectators = useGameStore(state => state.spectators);
//   const Message = usePlayer(state => state.message);
//   const status = useStatusStore(state => state.status);
//   const settingRef = useRef(null);
//   const GameStatus = useGameStore(state => state.status);
//   const gameType = useGameStore(state => state.gameType);
//   let gameOver = false;
//   let spec;




//   // const remindToAbort = useStatusStore(state => state.time);
//   const [remindToAbort, setRemindToAbort] = useState(30);

//   // -----------------------[ Pagination HOOKS ]-----------------------

//   const [pageNumber, setPageNumber] = useState(0);
//   const [isLast, setIsLast] = useState(false);
//   const [loding, setLoding] = useState(true);

//   // -----------------------[ End Pagination HOOKS ]-------------------

//   // -----------------------[ Pagination code ]------------------------
//   useEffect(() => {
//     if (!id)
//       return;
//     const chat = async (pageNumber) => {
//       setLoding(true);
//       try {
//         // const res = await axios.get(`http:///api/v1/game/${id}/chat?pageNumber=${pageNumber}`,
//         const res = await api.get(`/api/v1/game/${id}/chat?pageNumber=${pageNumber}`);

//         console.log(res.data);
//         console.log(res.data.message);
//         for (let m of res.data?.message ?? []) {
//           if (m.type === "game") {
//             setMsg(prev => [...prev, m]);
//             console.log(m);
//           }
//           else
//             setSpectMsg(prev => [...prev, m]);

//         }
//         // if (res.data?.message) {
//         //   const { gameMsg, spacteMsg } = res.data.message.reduce((acc, v) => {
//         //     if (v.type === "game")
//         //       acc.gameMsg.push(v);
//         //     else if (v.type === "spectators")
//         //       acc.spacteMsg.push(v);
//         //     return acc;
//         //   }, { gameMsg: [], spacteMsg: [] })

//         //   console.log(gameMsg);

//         //   console.log(spacteMsg);
//         //   setMsg(gameMsg);
//         //   setSpectMsg(spacteMsg);
//         // }
//         setIsLast(isTrue(res.data.isLast));
//         setLoding(false);
//       }
//       catch (e) {
//         console.log(e);
//       }
//     }
//     if (!isLast)
//       chat(pageNumber);

//   }, [id, pageNumber])
//   // -----------------------[ End Pagination code ]--------------------

//   // -----------------------[ handle spectetors ]----------------------

//   if (spectators >= 1000) {
//     spec = spectators / 1000 + "K";
//   }
//   else
//     spec = Number(spectators);

//   // -----------------------[ handle spectetors ]----------------------


//   const { message, prvMsg } = useInput("/topic/game/" + gameType + "/" + id + "/chat");
//   console.log(message);
//   if (GameStatus === "FINISHED" || GameStatus === "DRAW") {
//     gameOver = true;
//   }

//   useEffect(() => {
//     // if (isLast && message)
//     setMsg(prev => [...prev, message]);

//     if (prvMsg) {
//       setSpectMsg(prev => [...prev, prvMsg]);
//     }


//   }, [message, isLast, prvMsg])

//   const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();

//   let showPrivate = false;
//   if (!whitePlayer.isYou && !blackPlayer.isYou) {
//     showPrivate = true;
//   }
//   else if (gameOver)
//     showPrivate = true;



//   const resignRef = useRef(null);
//   const scrollRef = useRef(null);


//   function getMsgs() {
//     if (msg == null)
//       return null;
//     const result = msg.map((value, index) => {
//       if (value == null)
//         return null;

//       let position = ""
//       let round = "rounded-r-xl"

//       if (value.username == username) {
//         position = "items-end"
//         round = "rounded-l-xl rounded-br-xl"
//       }

//       return (
//         <div key={index} className={`flex gap-2 items-start`}>
//           <p className="font-bold text-md shrink-0 flex-none">{value.username}:</p>
//           <p className="break-words whitespace-pre-wrap w-[50%] pb-2 flex-auto">{value.message}</p>
//         </div>
//       )
//     })
//     return result;
//   }


//   // ----------------------[ get Spectetors Messages ]---------------------------------

//   function getSpectetorsMsg() {
//     // if (whitePlayer.isYou || blackPlayer.isYou)
//     //   return;
//     if (spectMsg == null || spectMsg.length === 0)
//       return;
//     const result = spectMsg.map((value, index) => {
//       if (value == null)
//         return null;

//       let position = ""
//       let round = "rounded-r-xl"

//       if (value.username == username) {
//         position = "items-end"
//         round = "rounded-l-xl rounded-br-xl"
//       }

//       return (
//         <div key={index} className={`flex gap-2 items-start`}>
//           <p className="font-bold text-md shrink-0 flex-none">{value.username}:</p>
//           <p className="break-words whitespace-pre-wrap w-[50%] pb-2 flex-auto">{value.message}</p>
//         </div>
//       )
//     })
//     return result;

//   }
//   // <Check color="#FFC300" />
//   // ----------------------[ get Spectetors Messages ]---------------------------------


//   const getScroll = (e) => {
//     const target = e.target;
//     // if (isLast)
//     //   return;

//     // console.log("scrollHeight is => " + target.scrollHeight);
//     // console.log("clientHeight is => " + target.clientHeight);
//     // console.log("scrollTop is => " + target.scrollTop);

//     if (target.scrollHeight <= target.clientHeight + target.scrollTop + 1) {
//       console.log("I GET THE END !!!!!");
//       const newEle = document.createElement('h6');
//       if (!isLast) {
//         newEle.textContent = "LODING ..........";
//         newEle.className = "font-bold bg-red-600 text-center";
//         // target.appendChild(newEle);
//         // setLoding(false);
//         setPageNumber((prev) => prev + 1);
//       }
//       else if (isLast) {
//         newEle.textContent = " END ";
//         newEle.className = "font-bold bg-red-600 text-center";
//         // target.appendChild(newEle);
//       }
//     }
//   }


//   useEffect(() => {
//     const media = window.matchMedia("(min-width: 1280px)");

//     function handleChange(e) {
//       if (e.matches) {
//         // xl and larger
//         setShow(0);
//       }
//     }

//     handleChange(media);

//     media.addEventListener("change", handleChange);

//     return () => {
//       media.removeEventListener("change", handleChange);
//     };
//   }, []);

//   useEffect(() => {
//     if (!scrollRef.current)
//       return;


//     scrollRef.current?.lastElementChild?.scrollIntoView();
//   }, [msg, spectMsg])


//   // Calculate time to abourt and to disconnect player

//   useEffect(() => {
//     if (status === "autoAbort" && remindToAbort > 0) {
//       const timer = setInterval(() => {
//         if (remindToAbort > 0)
//           setRemindToAbort(prev => prev - 1);
//       }, 1000);
//       if (remindToAbort < 0)
//         clearInterval(timer);
//     }

//   }, [status, gameOver])

//   console.log(spectators);

//   return (
//     // <div className="flex flex-col border-2 border-gray-700 rounded-xl text-white xl:h-full h-screen">
//     <div className="flex flex-col border-2 border-gray-700 rounded-xl text-white h-full min-h-0 overflow-hidden">
//       {/* border-2 border-gray-700 rounded-xl */}
//       <div className="w-full flex items-center justify-evenly relative p-2">
//         <div className="w-full flex flex-1 justify-around">
//           <button className={`p-1 ${show === 0 ? "font-bold" : "text-[#B8C0CC]"}`} onClick={() => { setShow(0) }}>Chat</button>
//           <button className={`overflow-hidden p-1 ${show === 1 ? "font-bold " : "text-[#B8C0CC]"} ${showPrivate ? "" : "hidden"}`} onClick={() => { setShow(1) }}>Private Chat</button>
//           <button className={`xl:hidden p-1 ${show === 2 ? "font-bold" : "text-[#B8C0CC]"}`} onClick={() => { setShow(2) }}>Moves</button>
//         </div>
//         <div className="flex justify-between items-center">
//           <Eye />
//           <p className="font-light pl-2">{spectators ? spec : "0"}</p>
//         </div>


//         <hr className="h-1 w-full bg-neutral-quaternary border-0 bg-gray-700 absolute bottom-0" />
//       </div>



//       <div ref={scrollRef}
//         onScroll={getScroll}
//         // className="w-full min-h-0 flex-1 p-2 overflow-y-scroll flex flex-col gap-2 scrollbar-none scrollbar-thumb-sky-700 scrollbar-track-sky-100">
//         className="w-full min-h-0 flex-1 p-2  flex flex-col gap-2  ">
//         {/* {getMsgs()} */}

//         <h5 className=" font-semibold">{GameStatus !== "PLAYING" ? `This Game is ` + GameStatus : "New Game Start"}</h5>
//         <p className="font-sans text-yellow-500 hidden sm:text-l sm:flex">{status == "autoAbort" && !gameOver && `Auto abort in ${remindToAbort}s`}</p>
//         {/* <div className=""> */}
//         {Message}
//         {show === 0 ? (<>
//           <div className="flex justify-center items-center">
//             <div className="h-px w-1/2 bg-bright_golden"></div>
//             <p className="pl-2 pr-2 ">Chat</p>
//             <div className="h-px w-1/2 bg-bright_golden"></div>
//           </div>
//           <div className="overflow-y-scroll scrollbar-none">
//             {getMsgs()}
//           </div>
//         </>
//         ) : (
//           ""
//         )}
//         {/* </div> */}
//         {
//           show === 1 ? (
//             <>
//               <div className="flex justify-center items-center">
//                 <div className="h-px w-1/2 bg-bright_golden"></div>
//                 <p className="pl-2 pr-2">Spectetors</p>
//                 <div className="h-px w-1/2 bg-bright_golden"></div>
//               </div>
//               <div className="overflow-y-scroll scrollbar-none">
//                 {getSpectetorsMsg()}
//               </div>
//             </>
//           ) : ("")
//         }
//         {
//           show === 2 ? (<>
//             <div className="flex justify-center items-center">
//               <div className="h-px w-1/2 bg-bright_golden"></div>
//               <p className="pl-2 pr-2 ">Moves</p>
//               <div className="h-px w-1/2 bg-bright_golden"></div>
//             </div>
//             <MoveList />
//           </>
//           ) : ("")
//         }
//       </div>

//       {show === 0 && (whitePlayer.isYou || blackPlayer.isYou) ? (

//         <Input setMsg={setMsg} destination={"/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />

//       ) : ("")}
//       {show === 1 ? (<Input setMsg={setMsg} destination={"/private/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />) : ("")}
//       {show === 2 ? (<MovesAction
//         resignRef={resignRef}
//         goFirst={goFirst}
//         goEnd={goEnd}
//         goLeft={goLeft}
//         goRghit={goRghit}
//         settings={settingRef}
//       />) : ("")}

//       <ResignDialog resignRef={resignRef}></ResignDialog>
//       <SettingsDialog settingRef={settingRef}></SettingsDialog>
//     </div>
//   )
// }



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

dayjs.extend(relativeTime)

export function GetTimeByDayjs({ time }) {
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

export function GetTimeForChat({time}) {

  const res = dayjs(time).format("HH:mm")

  return (<>{res}</>)
}


export default function Chat() {

  const [msg, setMsg] = useState([]);
  const [spectMsg, setSpectMsg] = useState([]);
  const [show, setShow] = useState(0);
  const id = useGameStore(state => state.id);
  const { whitePlayer, blackPlayer, username } = usePlayer();
  const spectators = useGameStore(state => state.spectators);
  const Message = usePlayer(state => state.message);
  const status = useStatusStore(state => state.status);
  const settingRef = useRef(null);
  const GameStatus = useGameStore(state => state.status);
  const gameType = useGameStore(state => state.gameType);
  let gameOver = false;
  let spec;

  const [remindToAbort, setRemindToAbort] = useState(30);

  const [pageNumber, setPageNumber] = useState(0);
  const [isLast, setIsLast] = useState(false);
  const [loding, setLoding] = useState(true);

  console.log(id);
  console.log(id);

  useEffect(() => {
    if (!id)
      return;
    const chat = async (pageNumber) => {
      setLoding(true);
      try {
        const res = await api.get(`/api/v1/game/${id}/chat?pageNumber=${pageNumber}`);

        for (let m of res.data?.message ?? []) {
          if (m.type === "game") {
        for (let m of res.data?.message ?? []) {
          if (m.type === "game") {
            setMsg(prev => [...prev, m]);
          }
          else
            setSpectMsg(prev => [...prev, m]);
        }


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

  if (spectators >= 1000) {
    spec = spectators / 1000 + "K";
  }
  else
    spec = Number(spectators);

  const { message, prvMsg } = useInput("/topic/game/" + gameType + "/" + id + "/chat");


  if (GameStatus === "FINISHED" || GameStatus === "DRAW") {
    gameOver = true;
  }

  useEffect(() => {
    setMsg(prev => [...prev, message]);

    if (prvMsg) {
      setSpectMsg(prev => [...prev, prvMsg]);
    }

  }, [message, isLast, prvMsg])

  const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();

  let showPrivate = false;
  if (!whitePlayer.isYou && !blackPlayer.isYou) {
    showPrivate = true;
  }
  else if (gameOver)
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
        <div key={index} className="flex gap-2 items-start text-sm leading-relaxed py-0.5">
          <p className="font-semibold shrink-0 flex-none text-bright_golden/90">{value.username}:</p>
          <p className="break-words whitespace-pre-wrap flex-auto text-text_primary">{value.message}</p>
        <div key={index} className="flex gap-2 items-start text-sm leading-relaxed py-0.5">
          <p className="font-semibold shrink-0 flex-none text-bright_golden/90">{value.username}:</p>
          <p className="break-words whitespace-pre-wrap flex-auto text-text_primary">{value.message}</p>
        </div>
      )
    })
    return result;
  }

  function getSpectetorsMsg() {
    if (spectMsg == null || spectMsg.length === 0)
      return;
    const result = spectMsg.map((value, index) => {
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
        <div key={index} className="flex gap-2 items-start text-sm leading-relaxed py-0.5">
          <p className="font-semibold shrink-0 flex-none text-bright_golden/90">{value.username}:</p>
          <p className="break-words whitespace-pre-wrap flex-auto text-text_primary">{value.message}</p>
        </div>
      )
    })
    return result;

  }

  const getScroll = (e) => {
    const target = e.target;

    if (target.scrollHeight <= target.clientHeight + target.scrollTop + 1) {
      const newEle = document.createElement('h6');
      if (!isLast) {
        newEle.textContent = "LODING ..........";
        newEle.className = "font-bold bg-red-600 text-center";
        setPageNumber((prev) => prev + 1);
      }
      else if (isLast) {
        newEle.textContent = " END ";
        newEle.className = "font-bold bg-red-600 text-center";
      }
    }
  }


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
    if (!scrollRef.current)
      return;
    scrollRef.current?.lastElementChild?.scrollIntoView();
  }, [msg, spectMsg])


  useEffect(() => {
    if (status === "autoAbort" && remindToAbort > 0) {
      const timer = setInterval(() => {
        if (remindToAbort > 0)
          setRemindToAbort(prev => prev - 1);
      }, 1000);
      if (remindToAbort < 0)
        clearInterval(timer);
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
            Private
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

        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary/40 text-text_secondary">
          <Eye className="size-3.5" />
          <span className="text-xs font-medium tabular-nums">{spectators ? spec : "0"}</span>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
      {/* Messages */}
      <div
        ref={scrollRef}
        onScroll={getScroll}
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

        {show === 0 ? (<>
          <div className="flex justify-center items-center gap-3 my-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
            <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Chat</p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col">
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

        {show === 0 ? (<>
          <div className="flex justify-center items-center gap-3 my-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
            <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Chat</p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col">
            {getMsgs()}
          </div>
        </>
        ) : ("")}

        {show === 1 ? (
          <>
            <div className="flex justify-center items-center gap-3 my-1">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
              <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Spectators</p>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col">
          </div>
        </>
        ) : ("")}

        {show === 1 ? (
          <>
            <div className="flex justify-center items-center gap-3 my-1">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
              <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Spectators</p>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-none flex flex-col">
              {getSpectetorsMsg()}
            </div>
          </>
        ) : ("")}

        {show === 2 ? (<>
          <div className="flex justify-center items-center gap-3 my-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
            <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Moves</p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
          </div>
          <MoveList />
        </>
        ) : ("")}
            </div>
          </>
        ) : ("")}

        {show === 2 ? (<>
          <div className="flex justify-center items-center gap-3 my-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
            <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Moves</p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
          </div>
          <MoveList />
        </>
        ) : ("")}
      </div>

      {show === 0 && (whitePlayer.isYou || blackPlayer.isYou) ? (
        <Input setMsg={setMsg} destination={"/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />
      ) : ("")}

      {show === 1 ? (
        <Input setMsg={setMsg} destination={"/private/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />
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

      <ResignDialog resignRef={resignRef}></ResignDialog>
      <SettingsDialog settingRef={settingRef}></SettingsDialog>
    </div>
  )
}
import { useContext, useEffect, useRef, useState } from "react"
import { MoveList} from "./moves";
import { gameContext } from "./game";
import MovesAction from "./Moves/MovesAction";
import ResignDialog from "./dialog/resignDialog";
import { useMovesHook } from "./hooks/useMoves";

import Input from "./chat/Input";
import useInput from "./hooks/useInput";


export default function Chat({setBTime, setWTime}) {

    // const [msg, setMsg] = useState([]);
    const [msg, setMsg] = useState([]);
    const [pmsg, setPmsg] = useState([]);
    const [show, setShow] = useState(0);
    const {player, setPlayer} = useContext(gameContext);

    const {message} = useInput("/topic/" + player.id + "/chat");

    useEffect(() => {
      setMsg(prev => [...prev, message]);

    }, [message])

    const {moves, go, goFirst, goEnd, goLeft, goRghit} = useMovesHook(setBTime, setWTime);

    let showPrivate = false;

    if (player.wusername == player.username || player.busername == player.username)
      showPrivate = true;


    
    const resignRef = useRef(null);


    function getMsgs() {
        if (msg == null)
          return null;
        // msg.forEach(it => console.log(it.msg));
        const result = msg.map((value, index) => {
          if (value == null)
            return null;

          let position = ""
          let round = "rounded-r-xl"

          if (value.username == player?.username)
          {
            position = "items-end"
            round = "rounded-l-xl rounded-br-xl"
            console.log(player.username);
          }

            return (
                <div key={index} className={`text-cyan-50 flex flex-col gap-2 ${position}`}>
                    <h5>{value.username}</h5>
                    <p className={`p-2 bg-gray-600 ${round} rounded-bl-xl w-fit pr-4 `}>{value.message}</p>
                    <small className="text-[10px] text-gray-400">{value.time}</small>
                </div>
            )
        })

        console.log(result);
        return result;
    }

    useEffect(() => {
        const chatBox = document.getElementById("chat");
        chatBox.scrollTop = chatBox.scrollHeight;
    })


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

      console.log(player.spectators);


    return (
        <div className="w-full row-span-3 border-2 border-gray-700 rounded-xl flex flex-col text-white h-screen xl:max-h-full">

              <div className="w-full h-10 flex items-center justify-evenly overflow-hidden p-5 border-2 border-gray-700 rounded-xl">
                <div className="w-full flex flex-1 justify-around">
                  <button className={`w-10 h-8 ${show === 0 ? "font-bold text-[#B8C0CC]": ""}`} onClick={() => {setShow(0)}}>Chat</button>
                  <button className={`h-8 overflow-hidden ${show === 1 ? "font-bold text-[#B8C0CC]": ""} ${showPrivate ? "": "hidden"}`} onClick={() => { setShow(1)}}>Private Chat</button>
                  <button className={`xl:hidden ${show === 2 ? "font-bold text-[#B8C0CC]": ""}`} onClick={() => {setShow(2)}}>Moves</button>
                </div>
                <div className="h-8 w-14 flex justify-between">
                  <svg className="w-fit"xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                  <p className="font-light">{player.spectators ? player.spectators: "0"}</p>
                </div>
                <br></br>
              </div>

              

              <div id="chat" className="w-full min-h-0 flex-1 p-8 overflow-y-scroll flex flex-col gap-2">
                {/* {getMsgs()} */}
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
                    <MoveList moves={moves} go={go} />
                  ) : ("")
                }
              </div>

              {show === 0 ? (

              <Input setMsg={setMsg} destination={"/topic/" + player.id + "/chat"} source={"/app/" + player.id + "/chat"}/>
                    ) : ("")}
              {show === 1 ? (<Input setMsg={setMsg} destination={"/private/topic/" + player.id + "/chat"} source={"/app/" + player.id + "/privet/chat"}/>): ("")}
              {show === 2 ? (<MovesAction
                        resignRef={resignRef}
                        goFirst={goFirst}
                        goEnd={goEnd}
                        goLeft={goLeft}
                        goRghit={goRghit}
                    />) : ("")}

              <ResignDialog resignRef={resignRef}></ResignDialog>
            </div>
    )
}
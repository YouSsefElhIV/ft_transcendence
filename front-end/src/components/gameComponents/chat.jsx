import { useContext, useEffect, useRef, useState } from "react"
import { MoveList} from "./moves";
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


export default function Chat() {

    const [msg, setMsg] = useState([]);
    const [show, setShow] = useState(0);
    const id = useGameStore(state => state.id);
    const {whitePlayer, blackPlayer, username} = usePlayer();
    const spectators = useGameStore(state => state.spectators);
    const Message = usePlayer(state => state.message);
    // const status = useStatusStore(state => state.status);


    const {message} = useInput("/topic/" + id + "/chat");

    useEffect(() => {
      setMsg(prev => [...prev, message]);

    }, [message])

    const {moves, go, goFirst, goEnd, goLeft, goRghit} = useMovesHook();

    let showPrivate = false;

    if (whitePlayer.isYou || blackPlayer.isYou)
      showPrivate = true;


    
    const resignRef = useRef(null);


    function getMsgs() {
        if (msg == null)
          return null;
        const result = msg.map((value, index) => {
          if (value == null)
            return null;

          let position = ""
          let round = "rounded-r-xl"

          if (value.username == username)
          {
            position = "items-end"
            round = "rounded-l-xl rounded-br-xl"
          }

            return (
                <div key={index} className={`text-cyan-50 flex flex-col gap-2 ${position}`}>
                    <h5>{value.username}</h5>
                    <p className={`p-2 bg-gray-600 ${round} rounded-bl-xl w-fit pr-4 `}>{value.message}</p>
                    <small className="text-[10px] text-gray-400">{value.time}</small>
                </div>
            )
        })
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



    return (
        <div className="flex flex-col border-2 border-gray-700 rounded-xl text-white xl:h-full h-screen">
{/* border-2 border-gray-700 rounded-xl */}
              <div className="w-full flex items-center justify-evenly relative p-2">
                <div className="w-full flex flex-1 justify-around">
                  <button className={`p-1 ${show === 0 ? "font-bold": "text-[#B8C0CC]"}`} onClick={() => {setShow(0)}}>Chat</button>
                  <button className={`overflow-hidden p-1 ${show === 1 ? "font-bold ": "text-[#B8C0CC]"} ${showPrivate ? "": "hidden"}`} onClick={() => { setShow(1)}}>Private Chat</button>
                  <button className={`xl:hidden p-1 ${show === 2 ? "font-bold": "text-[#B8C0CC]"}`} onClick={() => {setShow(2)}}>Moves</button>
                </div>
                <div className="w-16 flex justify-between">
                <Eye />
                  <p className="font-light pr-6">{spectators ? spectators: "0"}</p>
                </div>
                
                
                <hr className="h-1 w-full bg-neutral-quaternary border-0 bg-gray-700 absolute bottom-0"/>
              </div>

              

              <div id="chat" className="w-full min-h-0 flex-1 p-8 overflow-y-scroll flex flex-col gap-2 scrollbar scrollbar-thumb-sky-700 scrollbar-track-sky-100">
                {/* {getMsgs()} */}
                <h5 className=" font-semibold"> New Game Start</h5>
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
                    <MoveList moves={moves} go={go} />
                  ) : ("")
                }
              </div>

              {show === 0 ? (

              <Input setMsg={setMsg} destination={"/topic/" + id + "/chat"} source={"/app/" + id + "/chat"}/>
                    ) : ("")}
              {show === 1 ? (<Input setMsg={setMsg} destination={"/private/topic/" + id + "/chat"} source={"/app/" + id + "/privet/chat"}/>): ("")}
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
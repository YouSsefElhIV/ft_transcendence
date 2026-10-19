import { useState } from "react";
import useInput from "../hooks/useInput";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { usePlayer } from "../../../store/playerStore";
import { Send } from "lucide-react";
import { useGameStore } from "../../../store/gameStore";

export default function Input({setMsg, destination, source}) {


    const [input, setInput] = useState("");
    // const {sendMessge} = useInput(destination);
    const {Websocket, connect} = useWebsocket();
    const isBanned = usePlayer(state => state.isBanned);
    const gameStatus = useGameStore(state => state.status);


    function changeStat(evnt) {
        setInput(evnt.target.value);
    }

    function handelSubmit(e) {
        e.preventDefault();

        if (input == null || input == '')
          return;


        // setMsg(prev => [...prev, {username: "ziyos", msg: input, time: new Date()}]);

        // setInput('');
        const data = {
            message: input
        }

        // sendMessge(source, data);
        if (!connect)
            return;
        Websocket.publish(source, data);
        setInput('');
    }

  return (
    <div className="w-full h-14 p-2 border-2 border-gray-500 rounded-lg xl:pb-4"
          hidden={gameStatus != "PLAYING"}>
      <form
        onSubmit={handelSubmit}
        className="flex justify-between gap-2 w-full"
      >
        <input
          className={`flex-1 rounded-lg border-2 border-black text-primary bg-bright_golden pl-2 placeholder:text-black`}
          type="text"
          onChange={changeStat}
          value={input}
          disabled={isBanned || gameStatus != "PLAYING"}
          placeholder="Send Message"
          maxLength={100}
          onInput={() => {
            if(this.value.length > 5) this.value = this.value.slice(0, 5);
          }}
        />

        <button
          className="flex justify-center items-center p-1 border-2 border-black size-8 xl:w-12 rounded-xl bg-bright_golden disabled:cursor-not-allowed text-primary"
          type="submit"
          disabled={isBanned || gameStatus != "PLAYING"}
        >
            <Send className="size-6"/>
        </button>
      </form>
    </div>
  );
}

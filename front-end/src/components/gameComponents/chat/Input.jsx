import { useState } from "react";
import useInput from "../hooks/useInput";
import { useWebsocket } from "../../../WebSocket/websocketContext";

export default function Input({setMsg, destination, source}) {


    const [input, setInput] = useState("");
    // const {sendMessge} = useInput(destination);
    const {Websocket, connect} = useWebsocket()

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
        console.log(connect)
        if (!connect)
            return;
        Websocket.publish(source, data);
        setInput('');
    }

  return (
    <div className="w-full h-14 p-2 border-2 border-gray-500 rounded-lg xl:pb-4">
      <form
        onSubmit={handelSubmit}
        className="flex justify-between gap-4 w-full"
      >
        <input
          className="flex-1 rounded-lg border-2 border-gray-400 text-gray-300 bg-gray-500 pl-2"
          type="text"
          onChange={changeStat}
          value={input}
        />

        <button
          className="pl-2 pb-2 pr-2 border-2 border-gray-400 w-16 rounded-xl bg-gray-500"
          type="submit"
        >
          <div className="flex justify-center text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 18"
              width={24}
              height={24}
            >
              <path fill="none" d="M0 0h24v24H0z" />
              <path
                fill="currentColor"
                d="M1.946 9.315c-.522-.174-.527-.455.01-.634l19.087-6.362c.529-.176.832.12.684.638l-5.454 19.086c-.15.529-.455.547-.679.045L12 14l6-8-8 6-8.054-2.685z"
              />
            </svg>
          </div>
        </button>
      </form>
    </div>
  );
}

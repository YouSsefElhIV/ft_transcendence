import { useWebsocket } from "../../../WebSocket/websocketContext";
import { gameContext } from "../game";

import { useContext } from "react";

export default function MovesAction({resignRef, goFirst, goEnd, goLeft, goRghit}) {


  const {player, setPlayer} = useContext(gameContext);

  const {Websocket, connect} = useWebsocket();
  function sendDraw() {
    if (!connect)
      return;

    const msg = {
      status: "draw"
    }
    Websocket.publish("/app/game/" + player.id + "/draw", msg);
  }

  function Resign() {
    if (!resignRef.current)
      return;
    resignRef.current.open ? resignRef.current.close() : resignRef.current.showModal();
  }

  return (
    <div className="grid grid-flow-col h-auto border-[3px] border-gray-700 rounded-xl p-2 justify-between overflow-clip">
      <div className="flex gap-3">
        <button
          className="bg-red-600 rounded-xl h-full w-full border border-gray-500"
          onClick={Resign}
        >
          <svg
            className="h-8 w-16 font-serif text-white grid"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />
          </svg>
        </button>
        <button
          className="bg-yellow-600 rounded-xl h-full w-full border border-gray-500"
          onClick={sendDraw}
        >
          <svg
            className="h-8 w-16 font-serif text-white grid"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m11 17 2 2a1 1 0 1 0 3-3" />
            <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
            <path d="m21 3 1 11h-2" />
            <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
            <path d="M3 4h8" />
          </svg>
        </button>
      </div>
      <div className="flex gap-3">
        <button onClick={goFirst}>
          <svg
            className="w-12 h-10 border rounded-xl border-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m11 17-5-5 5-5" />
            <path d="m18 17-5-5 5-5" />
          </svg>
        </button>
        <button onClick={goLeft}>
          <svg
            className="w-12 h-10 border rounded-xl border-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <button onClick={goRghit}>
          <svg
            className="w-12 h-10 border rounded-xl border-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        <button onClick={goEnd}>
          <svg
            className="w-12 h-10 border rounded-xl border-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 17 5-5-5-5" />
            <path d="m13 17 5-5-5-5" />
          </svg>
        </button>
      </div>
    </div>
  );
}

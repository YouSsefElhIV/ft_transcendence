import Board from "./board";
import Players from "./players";
import Moves from "./moves";
import Chat from "./chat";

import { Client } from "@stomp/stompjs";
import { useEffect, useState, useContext, createContext } from "react";

import { useParams, useNavigate } from "react-router-dom";
import axios  from "axios";


//   <!-- White Pieces -->
  // <span class="text-stone-100 select-none">♔</span>
  // <span class="text-stone-100 select-none">♕</span>
  // <span class="text-stone-100 select-none">♖</span>
  // <span class="text-stone-100 select-none">♗</span>
  // <span class="text-stone-100 select-none">♘</span>
  // <span class="text-stone-100 select-none">♙</span>

  // <!-- Black Pieces -->
  // <span class="text-stone-900 select-none">♚</span>
  // <span class="text-stone-900 select-none">♛</span>
  // <span class="text-stone-900 select-none">♜</span>
  // <span class="text-stone-900 select-none">♝</span>
  // <span class="text-stone-900 select-none">♞</span>
  // <span class="text-stone-900 select-none">♟</span>


export const data = {
  id: "",
  game_type: "",
  time: "",
  status: "",
  you: "",
  Wimage: "",
  Wusername: "",
  Welo: "",
  Bimage: "",
  Busername: "",
  Belo: "",
  fen: "",
  from: "",
  to: "",
  btime: "",
  wtime: ""
}

export const gameContext = createContext();

export default function Game() {
  const nav = useNavigate();

  const gameId = useParams();
  const [moves, setMoves] = useState({movefrom: "", moveto: ""})

  const [player, setPlayer] = useState(data);
  const [turn, setTurn] = useState("w");

  const [Wtime, setWTime] = useState(0);
  const [Btime, setBTime] = useState(0);


  console.log(player);

  useEffect(() => {
    if (!player.wtime || !player.btime) return;

    setWTime(parseInt(player.wtime, 10));
    setBTime(parseInt(player.btime, 10));
  }, [player]);


  useEffect(() => {
    const login = async () => {
      try {
        const response = await axios.post(
          "http://localhost:8080/api/v1/game/start",
          {
            id: gameId.gameid
          },
          {
            withCredentials: true,
          }
        );
        // const data = JSON.parse(response.data);
        setPlayer(response.data);

      } catch (error) {
        if (axios.isAxiosError(error)) {
          nav("/login");
        }
      }
    };
  
    login();
  }, [gameId.gameid]);


  useEffect(() => {
    const client = new Client({
      brokerURL: "ws://localhost:8080/ws",
      reconnectDelay: 10000,
    
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });
    
    client.onConnect = () => {
    
      client.subscribe("/topic/game", (message) => {
  
  
        const data = JSON.parse(message.body);
  
        console.log(data);
  
  
        setMoves({movefrom: data.moveFrom, moveto: data.moveTo})
  
      });
    };
    client.activate();

  }, [gameId.gameid]);

  const color = player.you;
  let opponent;
  let opTime;
  let myTime;
  if (color === "black") {
    opponent = "white";
    opTime = Wtime;
    myTime = Btime;
  }
  else {
    opponent = "black";
    opTime = Btime;
    myTime = Wtime;
  }

  useEffect(() => {
    const interval = setInterval(() => {

        if (turn === "w") {
            setWTime(prev => Math.max(0, prev - 1));
        }

        if (turn === "b") {
            setBTime(prev => Math.max(0, prev - 1));
        }

    }, 1000);
    return () => clearInterval(interval);
  }, [turn])

  console.log(Wtime);
  console.log(Btime);

  return (
    <>

    <gameContext.Provider value={player}>
      <div className="lg:grid lg:grid-cols-2 md:flex md:flex-row bg-gradient-to-tr from-[#222e4a] to-[#121829] w-screen h-screen">
        <div className="flex justify-center items-center">
          <div className="w-10/12 flex flex-col border-2 border-gray-700 rounded-xl p-12 pt-2 pb-2">
            <Players color={opponent} turn={turn} time={opTime}/>
            <div className="flex">
              <Board turn={turn} setTurn={setTurn}/>
            </div>
            <Players color={color} turn={turn} time={myTime}/>
          </div>
        </div>

        <div className="flex justify-center items-center w-full h-full ">
          <div className=" w-3/5 h-full p-5 grid gap-12 ">

            <Moves/>

            <Chat/>
          </div>
        </div>
      </div>

      </gameContext.Provider>
    </>
  );
}

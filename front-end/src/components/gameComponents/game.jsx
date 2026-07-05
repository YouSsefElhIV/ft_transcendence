import Board from "./board";
import Players from "./players";
import Moves from "./moves";
import Chat from "./chat";

import { Client } from "@stomp/stompjs";
import { useState } from "react";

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

const W_data = {
  name : "youssef",
  elo : 1200,
  color : 1,
  img : "https://cdn.intra.42.fr/users/fa6aedc40c4e722d438d98108b0a69a3/yel-haya.jpg",
  turn : 1,
}

const B_data = {
  name : "amine",
  elo : 1000,
  color : 0,
  img : "https://cdn.intra.42.fr/users/d2fb489a3f779311f881fd0907ae1f93/aouanni.jpg",
  turn: 0
}

export default function Game() {

  const [moves, setMoves] = useState({movefrom: "", moveto: ""})

  const token = "eyJhbGciOiJIUzI1NiJ9.eyJUWVBFIjoiQUNDRVNTX1RPS0VOIiwiaWF0IjoxNzgzMjY0MTg1LCJzdWIiOiJjbGllbnQxOSIsImV4cCI6MTc4MzI2NDQ4NX0.2xU_8zYWypU3Y_KcE85ARyVCAve1MyoOn9R8m45DMTc";


  const client = new Client({
    brokerURL: "ws://localhost:8080/ws",
  
    connectHeaders: {
      Authorization: "Bearer " + token,
    },
  
    // debug: (msg) => console.log(msg),
  
    reconnectDelay: 10000,
  
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
  });
  
  client.onConnect = () => {
    // console.log("Connected to Spring boot");
  
    client.subscribe("/topic/game", (message) => {
      // console.log("Received:", message.body);


      const data = JSON.parse(message.body);

      console.log(data);


      setMoves({movefrom: data.moveFrom, moveto: data.moveTo})

    });
  };
  client.activate();

  return (
    <>
      <div className="lg:grid lg:grid-cols-2 md:flex md:flex-row bg-gradient-to-tr from-[#222e4a] to-[#121829] w-screen h-screen">
        <div className="flex justify-center items-center">
          <div className="w-10/12 flex flex-col border-2 border-gray-700 rounded-xl p-12 pt-2 pb-2">
            <Players name={W_data.name} elo={W_data.elo} img={W_data.img} turn={W_data.turn}/>
            <div className="flex">
              <Board moveTo={moves.moveto} moveFrom={moves.movefrom}/>
            </div>
            <Players name={B_data.name} elo={B_data.elo} img={B_data.img} turn={B_data.turn}/>
          </div>
        </div>

        <div className="flex justify-center items-center w-full h-full ">
          <div className=" w-3/5 h-full p-5 grid gap-12 ">

            <Moves/>

            <Chat/>
          </div>
        </div>
      </div>
    </>
  );
}

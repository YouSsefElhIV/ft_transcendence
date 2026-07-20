import { useContext, useEffect, useState } from "react";
import { gameContext } from './game';

let time = 10;

function getPieces(pieces) {
  if (!pieces || !Array.isArray(pieces)) {
    return [];
  }
  return pieces.map((piece, id) => ({
    id: id + 1,
    piece: piece
  }))
}

export default function Players({color , turn, time}) {

  const { player, timeout } = useContext(gameContext);

  const [offline, setOffline] = useState(30);
  let gameOver = false;
  let winner = false;



  let isOnline = true;
  // console.log(color);
  // console.log(timeout.player);
  // console.log(player.winner);
  // console.log(timeout.status);
  console.log(player.status);
  if (timeout.status == "disconnect" && color == timeout.player) {
    isOnline = false;
  }
  if (timeout.status == "connected") {
    isOnline = true;
    // setOffline(0);
  }
  if ((timeout.status == "FINISHED" && timeout.winner != null) ||
    (player.status == "FINISHED" && player.winner != null)) {
    // isOnline = true;
    gameOver = true;
    if (color == timeout.winner || color == player.winner)
      winner = true;
  }

  if (player.status == "DRAW") {
    gameOver = true;
    console.log("IIIIIIIIIIII");
    winner = true;
  }

  let colore = "";

  let playerdata = {
    username: "",
    elo: "",
    image: "",
    color: "",
    pieces: []
    };

    // console.log("data cammint is => " + time);

    if (color === "white") {
        playerdata = {
            username: player.wusername,
            elo: player.welo,
            image: player.wimage,
            color: color,
            pieces: player.whiteCapture
        };
    }

    if (color === "black") {
        playerdata = {
            username: player.busername,
            elo: player.belo,
            image: player.bimage,
            color: color,
            pieces: player.blackCapture
        };
    }



    const format = (mytime) => {
      // console.log(mytime);
      // if (mytime == 0) {
      //   return "00:00";
      // }
      const min = Math.floor(mytime / 60000);
      const sec = Math.floor((mytime % 60000) / 1000);
      return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
      // return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    }
  

  useEffect(() => {
    if (isOnline) {
      setOffline(30);
      return;
    }

    const interval = setInterval(() => {
      setOffline(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOnline]);

  // const timeColor = turn === 1 ? "bg-[#7a6932]" : "";


  let timeColor = "";

  if (turn == "w" && color == "white"){
    if (time <= 0)
      timeColor = "bg-red-600";
    else
      timeColor = "bg-[#7a6932]";
  }
  else if (turn == "b" && color == "black"){
    if (time <= 0)
      timeColor = "bg-red-600";
    else
      timeColor = "bg-[#7a6932]";
  }
  if (color == "white")
    colore = "text-[#797979]";
  else
    colore = "text-white";
    

  return (
        <div className="flex justify-between items-center p-3 overflow-clip">
            <div className="flex p-2 gap-1">
              <div className="relative inline-block">
                    <img
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-500"
                      src={playerdata.image}
                      alt={playerdata.username}
                    />
                    <span
                      className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-1 ring-gray-500 ${
                        isOnline ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />
                </div>


              {/* <span class="top-0 left-7 absolute w-3.5 h-3.5 bg-green-500 rounded-full"></span> */}
              {/* </div> */}
              <div className="flex flex-col pl-2">
                <div className="flex flex-row gap-2">
                  <p className="font-bold text-white">{playerdata.username}</p>
                  <p className="font-sans text-gray-400">{playerdata.elo}</p>
                  <p className="font-sans text-yellow-700">{!isOnline && !gameOver && `Auto resign in ${offline}s`}</p>
                  {gameOver && winner && <img className="" src="/src/assets/images/winner.png"></img>}
                </div>
                <div className="flex">
                  {getPieces(playerdata.pieces).map((p) => {
                      return <span key={p.id} className={`${colore} font-bold text-xl`}>{p.piece}</span>;
                  })}
                </div>
              </div>
            </div>
            <div className={`h-14 w-24 ${timeColor} border-2 border-gray-500 rounded-xl flex items-center flex-col justify-center`}>
              <p className="text-white text-2xl font-semibold"> {/* try to change font to mono */}
                {format(time)}
              </p>
            </div>
          </div>
    )
}
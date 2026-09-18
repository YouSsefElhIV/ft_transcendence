import { useContext, useEffect, useState } from "react";
import { gameContext } from './game';
import { usePlayer } from "../../store/playerStore";
import { useBoardStore } from "../../store/boardStore";
import { useGameStore } from "../../store/gameStore";
import { setTime } from "../../store/boardStore";

import { Chess } from "chess.js";
import { setStatusStore, useStatusStore } from "../../store/StatusStore";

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

function getPoint(pieces, color) {
  if (!pieces || !Array.isArray(pieces))
    return ;

  let point = 0;

  if (color) {
    const opponent = useBoardStore.getState().blackCapture;
    for (const piece of pieces) {
      if (piece == "♟")
        point += 1;
      else if (piece == "♞" || piece == "♝") {
        point += 3
      }
      else if (piece == "♛")
        point += 9;
      else if (piece == "♜")
        point += 5;
    }
    if (!opponent || !Array.isArray(opponent))
      return (point);
    for (const piece of opponent) {
      if (piece == "♙")
        point -= 1;
      else if (piece == "♗" || piece == "♘")
        point -= 3;
      else if (piece == "♕")
        point -= 9;
      else if (piece == "♖")
        point -= 5;
    }
  }
  else {
    const opponent = useBoardStore.getState().whiteCapture;
    for (const piece of pieces) {
      if (piece == "♙")
        point += 1;
      else if (piece == "♗" || piece == "♘") {
        point += 3
      }
      else if (piece == "♕")
        point += 9;
      else if (piece == "♖")
        point += 5;
    }
    if (!opponent || !Array.isArray(opponent))
      return (point);
    for (const piece of opponent) {
      if (piece == "♟")
        point -= 1;
      else if (piece == "♞" || piece == "♝")
        point -= 3;
      else if (piece == "♛")
        point -= 9;
      else if (piece == "♜")
        point -= 5;
    }
  }
  return (point);
}

export default function Players({color}) {
  const turn = new Chess(useBoardStore.getState().fen, {skipValidation: true}).turn();
  // const chess = new Chess()
  // const turn = 

  // const turn = useBoardStore(status => status.turn);

  const {whitePlayer, blackPlayer} = usePlayer();

  const blackTime = useBoardStore(state => state.blackTime);
  const whiteTime = useBoardStore(state => state.whiteTime);
  const whiteCapture = useBoardStore(state => state.whiteCapture);
  const blackCapture = useBoardStore(state => state.blackCapture);
  const status = useStatusStore(state => state.status);
  const Cplayer = useStatusStore(state => state.player);
  const remindToAbort = useStatusStore(state => state.time);
  const PlayerWinner = useGameStore(state => state.winner);
  const GameStatus = useGameStore(state => state.status);
  // const [aborTime, setAborTime] = useState(remindToAbort);

  let gameOver = false;
  let winner = false;
  let abort = false;
  let isOnline = true;

  if (status == "connected") {
    isOnline = true;
    // setOffline(0);
  }
  if ((status == "FINISHED" && PlayerWinner != null)) {
    // isOnline = true;
    gameOver = true;
    // if (color == timeout.winner || color == player.winner)
    //   winner = true;
  }

  if (status == "DRAW") {
    gameOver = true;
    winner = true;
  }

  let colore = "";

  let playerdata;


  let time = 600000;


    if (color) {
      playerdata = {
          username: whitePlayer.username,
          elo: whitePlayer.elo,
          image: whitePlayer.image,
          color: color,
          pieces: whiteCapture
      };
      time = Number(whiteTime);
      // if (status == "autoAbort") {
      //   abort = true;
      // }
      // if (status == "PLAYING") {
      //   abort = false;
      // }
      if (status == "disconnect" && Cplayer == "white") {
          isOnline = false;
      }
    }
    if (!color) {
      playerdata = {
          username: blackPlayer.username,
          elo: blackPlayer.elo,
          image: blackPlayer.image,
          color: color,
          pieces: blackCapture
      };
      time = Number(blackTime);
      if (status == "disconnect" && Cplayer == "black") {
        isOnline = false;
    }
    }

    // {
      const chess = new Chess(useBoardStore.getState().fen, {skipValidation: true});
    // }


    const format = (mytime) => {
      if (mytime < 0) {
        return "00:00";
      }
      const min = Math.floor(mytime / 60000);
      const sec = Math.floor((mytime % 60000) / 1000);
      if (min <= 0) {
        const mil = Math.floor((mytime % 1000) / 100);
        return `${String(min).padStart(1, '0')}:${String(sec).padStart(2, '0')}.${String(mil).padStart(1, '0')}`;
      }
      return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    }
  

  // useEffect(() => {
  //   // if (isOnline) {
  //   //   setOffline(30);
  //   //   return;
  //   // }

  //   if (status == "PLAYING") {
  //     // setAborTime(30);
  //     setStatusStore({time: 30});
  //     return;
  //   }

  //   if (status == "autoAbort") {
  //     const interval = setInterval(() => {
  //       // setAborTime(prev => {
  //       //   if (prev <= 1) {
  //       //     clearInterval(interval);
  //       //     return 0;
  //       //   }
  //       //   return prev - 1;
  //       // });
  //       if (remindToAbort <= 1) {
  //         clearInterval(interval);
  //         setStatusStore({time: 0});
  //       }
  //       setStatusStore({
  //         time: remindToAbort - 1,
  //       })
  //     }, 1000);
  //     return () => clearInterval(interval);
  //   }

  // }, [isOnline, status]);
  

  // const timeColor = turn === 1 ? "bg-[#7a6932]" : "";


  let timeColor = "";

  if (turn == "w" && color){
    if (time <= 0)
      timeColor = "bg-red-600";
    else
      timeColor = "bg-[#7a6932]";
  }
  else if (turn == "b" && !color){
    if (time <= 6000)
      timeColor = "bg-red-600";
    else
      timeColor = "bg-[#7a6932]";
  }
  if (color)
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
                  <p className="text-white">{playerdata.username}</p>
                  <p className="font-sans text-gray-400">{playerdata.elo}</p>
                  <p className="font-sans text-yellow-500">{!isOnline && !gameOver && `Auto resign in ${remindToAbort}s`}</p>
                  <p className="font-sans text-yellow-500">{status == "autoAbort" && !gameOver && `Auto abort in ${remindToAbort}s`}</p>
                  {gameOver && winner && <img className="" src="/src/assets/images/winner.png"></img>}
                </div>
                <div className="flex">
                  {getPieces(playerdata.pieces).map((p) => {
                      return <span key={p.id} style={{ fontFamily: '"Noto Sans Symbols 2", sans-serif' }} className={`${colore} text-xl`}>{p.piece}</span>;
                  })}
                  <div className="text-gray-400 font-serif pl-2">
                    {getPoint(playerdata.pieces, color) > 0 ? "+" + getPoint(playerdata.pieces, color) : ""}
                  </div>
                </div>
              </div>
            </div>
            <div className={`p-2 ${timeColor} border-2 border-gray-500 rounded-xl flex items-center flex-col justify-center`}>
              <p className="text-white xl:text-2xl xl:font-semibold"> {/* try to change font to mono */}
                {format(time)}
              </p>
            </div>
          </div>
    )
}
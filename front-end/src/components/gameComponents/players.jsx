import { useContext, useEffect, useState } from "react";
import { gameContext } from './game';
import { usePlayer } from "../../store/playerStore";
import { useBoardStore } from "../../store/boardStore";
import { useGameStore } from "../../store/gameStore";

import { Chess } from "chess.js";
import { setStatusStore, useStatusStore } from "../../store/StatusStore";


import Skeleton from 'react-loading-skeleton'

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
    return;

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

export default function Players({ color }) {
  let turn = new Chess(useBoardStore.getState().fen, { skipValidation: true }).turn();
  // const chess = new Chess()
  // const turn = 

  // const turn = useBoardStore(status => status.turn);

  const { whitePlayer, blackPlayer } = usePlayer();

  const blackTime = useBoardStore(state => state.blackTime);
  const whiteTime = useBoardStore(state => state.whiteTime);
  const whiteCapture = useBoardStore(state => state.whiteCapture);
  const blackCapture = useBoardStore(state => state.blackCapture);
  const status = useStatusStore(state => state.status);
  const Cplayer = useStatusStore(state => state.player);
  const remindToAbort = useStatusStore(state => state.time);
  const PlayerWinner = useGameStore(state => state.winner);
  const GameStatus = useGameStore(state => state.status);
  const isGhost = useBoardStore(state => state.isGhost);
  const moves = useBoardStore(state => state.moves);
  // const [aborTime, setAborTime] = useState(remindToAbort);

  let gameOver = false;
  let winner = false;
  let abort = false;
  let isOnline = true;

  if (status == "connected") {
    isOnline = true;
    // setOffline(0);
  }
  if ((GameStatus == "FINISHED" && PlayerWinner != null)) {
    // isOnline = true;
    gameOver = true;
    // if (color == timeout.winner || color == player.winner)
    //   winner = true;
  }

  if (GameStatus == "DRAW") {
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
  const chess = new Chess(useBoardStore.getState().fen, { skipValidation: true });
  // }


  const format = (mytime) => {
    if (mytime < 0) {
      return "00:00";
    }
    const min = Math.floor(mytime / 60000);
    const sec = Math.floor((mytime % 60000) / 1000);
    // const min = Math.floor(mytime / 600000);
    // const sec = Math.floor((mytime % 60000) / 1000);
    if (min <= 0) {
      const mil = Math.floor((mytime % 1000) / 100);
      return `${String(min).padStart(1, '0')}:${String(sec).padStart(2, '0')}.${String(mil).padStart(1, '0')}`;
    }
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }


  let timeColor = "";

  if (isGhost && moves.length > 0) {
    turn = new Chess(moves[moves.length - 1].fen, { skipValidation: true }).turn();
  }

  if (turn == "w" && color) {
    if (time <= 60000)
      timeColor = "bg-red-600";
    else
      timeColor = "bg-[#7a6932]";
  }
  else if (turn == "b" && !color) {
    if (time <= 60000)
      timeColor = "bg-red-600";
    else
      timeColor = "bg-[#7a6932]";
  }
  if (color)
    colore = "text-[#797979]";
  else
    colore = "text-white";



  return (
    <div className="flex justify-between items-center overflow-clip w-full">
      {playerdata.username ? <>
      <div className="flex p-2 gap-1">
        <div className={`avatar size-7 sm:size-12 ${isOnline ? 'online' : 'offline'} `}>
            <img
              className="rounded-full object-cover ring-2 ring-gray-500"
              src={playerdata.image ? playerdata.image : "https://t4.ftcdn.net/jpg/09/87/21/59/360_F_987215948_e2K2zbgD1iEoq1BMCr0KFojEJKlPdmYE.jpg"}
              alt={playerdata.username}
            />


        </div>

        <div className="flex flex-col">
          <div className="flex flex-row gap-1 sm:gap-2">
            <p className="text-white text-sm sm:text-xl">{playerdata.username}</p>
            <p className="font-sans text-text_secondary text-sm sm:text-sm">{playerdata.elo}</p>
            <p className="font-sans text-yellow-500 hidden sm:text-l sm:flex">{!isOnline && !gameOver && `Auto resign in ${remindToAbort}s`}</p>
            
            {gameOver && winner && <img className="size-4 sm:size-6" src="/src/assets/images/winner.png"></img>}
          </div>
          <div className="flex text-white">

            {getPieces(playerdata.pieces).map((p) => {
              return <span key={p.id} style={{ fontFamily: '"Noto Sans Symbols 2", sans-serif' }} className={`${colore} text-sm sm:text-xl`}>{p.piece}</span>;
            })}
            <div className="text-gray-400 font-serif pl-2 text-sm sm:text-xl">
              {getPoint(playerdata.pieces, color) > 0 ? "+" + getPoint(playerdata.pieces, color) : ""}
            </div>
          </div>
        </div>
      </div>
      <div className={`p-2 w-12 h-7 sm:w-24 sm:h-10 ${timeColor} border-2 border-gray-500 rounded-md flex items-center flex-col justify-center`}>
        <p className="text-white text-sm sm:text-2xl sm:font-semibold">
          {format(time)}
        </p>
      </div> </>
      
      : 

      <div className="w-full flex">
        <div className=" size-12">
          <Skeleton height={40} circle={true}></Skeleton>
        </div>
        <div className="w-full pl-2 pr-2">
          <Skeleton height={25}></Skeleton>
          <Skeleton height={15}></Skeleton>
        </div>
        <div>
          <Skeleton width={100} height={40}></Skeleton>
        </div>
      </div>}
    </div>
  )
}
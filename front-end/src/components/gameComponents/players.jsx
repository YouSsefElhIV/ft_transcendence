// import { useEffect, useState } from "react";
// import { usePlayer } from "../../store/playerStore";
// import { useBoardStore } from "../../store/boardStore";
// import { useGameStore } from "../../store/gameStore";

// import { Chess } from "chess.js";
// import { setStatusStore, useStatusStore } from "../../store/StatusStore";


// import Skeleton from 'react-loading-skeleton'
// import PlayerImage from "../PlayerComponents/PlayerImage";
// import PlayerClock from "../PlayerComponents/PlayerClock";
// import { useSignal } from "@preact/signals-react";

// let time = 10;

// function getPieces(pieces) {
//   if (!pieces || !Array.isArray(pieces)) {
//     return [];
//   }
//   return pieces.map((piece, id) => ({
//     id: id + 1,
//     piece: piece
//   }))
// }

// function getPoint(pieces, color) {

//   const blackCapture = useBoardStore.getState().blackCapture;
//   const whiteCapture = useBoardStore.getState().whiteCapture;

//   if (!pieces || !Array.isArray(pieces))
//     return;

//   let point = 0;

//   if (color) {
//     const opponent = blackCapture;
//     for (const piece of pieces) {
//       if (piece == "♟")
//         point += 1;
//       else if (piece == "♞" || piece == "♝") {
//         point += 3
//       }
//       else if (piece == "♛")
//         point += 9;
//       else if (piece == "♜")
//         point += 5;
//     }
//     if (!opponent || !Array.isArray(opponent))
//       return (point);
//     for (const piece of opponent) {
//       if (piece == "♙")
//         point -= 1;
//       else if (piece == "♗" || piece == "♘")
//         point -= 3;
//       else if (piece == "♕")
//         point -= 9;
//       else if (piece == "♖")
//         point -= 5;
//     }
//   }
//   else {
//     const opponent = whiteCapture;
//     for (const piece of pieces) {
//       if (piece == "♙")
//         point += 1;
//       else if (piece == "♗" || piece == "♘") {
//         point += 3
//       }
//       else if (piece == "♕")
//         point += 9;
//       else if (piece == "♖")
//         point += 5;
//     }
//     if (!opponent || !Array.isArray(opponent))
//       return (point);
//     for (const piece of opponent) {
//       if (piece == "♟")
//         point -= 1;
//       else if (piece == "♞" || piece == "♝")
//         point -= 3;
//       else if (piece == "♛")
//         point -= 9;
//       else if (piece == "♜")
//         point -= 5;
//     }
//   }
//   return (point);
// }

// /*
// * Max move can be in one game is 5,949 but I convert it to 6,120
// * to if I add   
//  */

// export function format(mytime) {
//   if (mytime < 0) {
//     return "00:00";
//   }
//   if (Number(mytime) <= 3600000) {
//     const min = Math.floor(mytime / 60000);
//     // const sec = Math.floor((mytime % 60000) / 1000);
//     const sec = Math.floor((mytime % 60000) / 1000);
//     if (min <= 0) {
//       const mil = Math.floor((mytime % 1000) / 100);
//       return `${String(min).padStart(1, '0')}:${String(sec).padStart(2, '0')}.${String(mil).padStart(1, '0')}`;
//     }
//     return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
//   }
//   else if (Number(mytime) > 3600000 && Number(mytime) <= 86400000) {
//     // const hr = Math.floor(mytime / 3600000);
//     // const min = Math.floor((mytime % 3600000) / 60000 );
//     const hr = Math.floor(mytime / 60000);
//     const min = Math.floor((mytime % 60000) / 1000);
//     return `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
//   }
//   else if (Number(mytime) > 86400000) {
//     const day = Math.floor(mytime / 86400000);
//     const hr = Math.floor((mytime % 86400000) / 3600000);
//     const min = Math.floor((mytime % 3600000) / 60000);
//     const sec = Math.floor((mytime % 60000) / 1000);
//     return `${String(day).padStart(2, '0')}ᴅ:${String(hr).padStart(2, '0')}ʜ:${String(min).padStart(2, '0')}ᴍ:${String(sec).padStart(2, '0')}ꜱ`;
//   }
// }


// // export default function Players({ color }) {

// //   const { whitePlayer, blackPlayer } = usePlayer();

// //   const whiteCapture = useBoardStore(state => state.whiteCapture);
// //   const blackCapture = useBoardStore(state => state.blackCapture);
// //   const status = useStatusStore(state => state.status);
// //   const Cplayer = useStatusStore(state => state.player);
// //   const remindToAbort = useStatusStore(state => state.time);
// //   const PlayerWinner = useGameStore(state => state.winner);
// //   const GameStatus = useGameStore(state => state.status);
// //   const turn = useBoardStore(state => state.fen.split(" ")[1]);
// //   const [timer, setTimer] = useState(30);
// //   const [isOnline, setIsOnline] = useState(true);

// //   let gameOver = false;
// //   let winner = false;
// //   let abort = false;

// //   useEffect(() => {
// //     if (remindToAbort != null) {
// //       setTimer(remindToAbort);
// //     }
// //   }, [remindToAbort]);

// //   const isThisPlayerDisconnected = (status === "disconnect" && ((color && Cplayer === "white") || (!color && Cplayer === "black")));

// //   useEffect(() => {
// //     let clock;
// //     if (isThisPlayerDisconnected) {
// //       setIsOnline(false);
// //       clock = setInterval(() => {
// //         setTimer((prev) => (prev > 0 ? prev - 1: 0));
// //       }, 1000);
// //     }
// //     else {
// //       setIsOnline(true);
// //       setTimer(30);
// //     }
// //     return () => {
// //       if (clock) clearInterval(clock);
// //     };
// //   }, [isThisPlayerDisconnected])

// //   if (((GameStatus == "FINISHED" || GameStatus == "DRAW") && PlayerWinner != null)) {
// //     gameOver = true;
// //   }

// //   if (GameStatus == "DRAW") {
// //     gameOver = true;
// //     winner = true;
// //   }

// //   let playerdata;

// //   if (color) {
// //     playerdata = {
// //       username: whitePlayer.username,
// //       elo: whitePlayer.elo,
// //       image: whitePlayer.image,
// //       color: color,
// //       pieces: whiteCapture
// //     };
// //   }
// //   if (!color) {
// //     playerdata = {
// //       username: blackPlayer.username,
// //       elo: blackPlayer.elo,
// //       image: blackPlayer.image,
// //       color: color,
// //       pieces: blackCapture
// //     };
// //   }


// //   return (
// //     <div className="flex justify-between items-center overflow-clip w-full">
// //       {playerdata.username && playerdata.username !== "" ? <>
// //         <div className="flex p-1 gap-1">
// //           <PlayerImage playerdata={playerdata} online={isOnline} />

// //           <div className="flex flex-col">
// //             <div className="flex flex-row gap-1 sm:gap-2">
// //               <p className="text-white text-sm sm:text-xl">{playerdata.username}</p>
// //               <p className="font-sans text-text_secondary text-sm sm:text-sm">{playerdata.elo}</p>
// //               <p className="font-sans text-yellow-500 hidden sm:text-l sm:flex">{!isOnline && !gameOver && `Auto resign in ${timer}s`}</p>

// //               {gameOver && winner && <img className="size-4 sm:size-6" src="/src/assets/images/winner.png"></img>}
// //             </div>
// //             <div className="flex text-white">

// //               {getPieces(playerdata.pieces).map((p) => {
// //                 return <span key={p.id} style={{ fontFamily: '"Noto Sans Symbols 2", sans-serif' }} className={`text-sm sm:text-xl`}>{p.piece}</span>;
// //               })}
// //               <div className="text-gray-400 font-serif pl-2 text-sm sm:text-xl">
// //                 {getPoint(playerdata.pieces, color) > 0 ? "+" + getPoint(playerdata.pieces, color) : ""}
// //               </div>
// //             </div>
// //           </div>
// //         </div>
// //         <PlayerClock color={color ? "white" : "black"} />
// //       </>

// //         :

// //         <div className="w-full flex">
// //           <div className=" size-12">
// //             <Skeleton height={40} width={40} ></Skeleton>
// //           </div>
// //           <div className="w-full pl-2 pr-2">
// //             <Skeleton height={25}></Skeleton>
// //             <Skeleton height={15}></Skeleton>
// //           </div>
// //           <div>
// //             <Skeleton width={100} height={40}></Skeleton>
// //           </div>
// //         </div>}
// //     </div>
// //   )
// // }

// export default function Players({ color }) {
//   const { whitePlayer, blackPlayer } = usePlayer();

//   const whiteCapture = useBoardStore((state) => state.whiteCapture);
//   const blackCapture = useBoardStore((state) => state.blackCapture);
//   const status = useStatusStore((state) => state.status);
//   const Cplayer = useStatusStore((state) => state.player);
//   const PlayerWinner = useGameStore((state) => state.winner);
//   const GameStatus = useGameStore((state) => state.status);

//   const localStatus = localStorage.getItem("status");
//   const localTime = localStorage.getItem("time");
//   const isDisconnected = (status === "disconnect" || localStatus === "disconnect");
//   // const isOnline = !((status === "disconnect") && isTargetPlayer);
//   const isOnline = !isDisconnected;
//   const disconnectPlayer = Cplayer ? Cplayer : localStorage.getItem("player");

//   const [timer, setTimer] = useState(() => {
//     if (localTime && isDisconnected) {
//       const save = Math.floor((Date.now() - Number(localTime)) / 1000);
//       return Math.max(0, 30 - save);
//     }
//     return 30;
//   });

//   let gameOver = false;
//   let winner = false;


//   console.log("Cplayer => " + Cplayer);
//   console.log("localTime => " + localTime);

//   console.log("status => " + status);
//   // console.log("isStoredDisconnect => " + isStoredDisconnect);
//   // console.log("isTargetPlayer => " + isTargetPlayer);

//   console.log("======> " + isDisconnected);

//   useEffect(() => {
//     let clock;
//     if (isDisconnected) {
//         // localStorage.setItem("player", Cplayer);
//         if (!localStorage.getItem("time")) {
//           localStorage.setItem("time", Date.now().toString());
//           localStorage.setItem("status", "disconnect");
//           localStorage.setItem("player", Cplayer);
//         }
//       clock = setInterval(() => {
//         const lastTime = Number(localStorage.getItem("time"));
//         if (!lastTime)
//           return ;
//         const elapsed = Math.floor((Date.now() - lastTime) / 1000);
//         const remaind = Math.max(0, 30 - elapsed);

//         setTimer(remaind);
//         // localStorage.setItem("time", Date.now().toString());

//         if (remaind <= 0) {
//           clearInterval(clock);
//           localStorage.removeItem("time");
//           localStorage.removeItem("status");
//           localStorage.removeItem("player");
//         }
//       }, 1000);
//     } 
//     else {
//       localStorage.removeItem("time");
//       localStorage.removeItem("status");
//       localStorage.removeItem("player");
//       setTimer(30);
//     }
//     return () => {
//       if (clock) clearInterval(clock);
//     };
//   }, [status, isDisconnected]);

//   if ((GameStatus === "FINISHED" || GameStatus === "DRAW") && PlayerWinner != null) {
//     gameOver = true;
//   }

//   if (GameStatus === "DRAW") {
//     gameOver = true;
//     winner = true;
//   }

//   const playerdata = color
//     ? {
//         username: whitePlayer.username,
//         elo: whitePlayer.elo,
//         image: whitePlayer.image,
//         color: "white",
//         pieces: whiteCapture,
//       }
//     : {
//         username: blackPlayer.username,
//         elo: blackPlayer.elo,
//         image: blackPlayer.image,
//         color: "black",
//         pieces: blackCapture,
//       };

//   return (
//     <div className="flex justify-between items-center overflow-clip w-full">
//       {playerdata.username && playerdata.username !== "" ? (
//         <>
//           <div className="flex p-1 gap-1">
//             <PlayerImage playerdata={playerdata} online={isOnline} />

//             <div className="flex flex-col">
//               <div className="flex flex-row gap-1 sm:gap-2">
//                 <p className="text-white text-sm sm:text-xl">{playerdata.username}</p>
//                 <p className="font-sans text-text_secondary text-sm sm:text-sm">{playerdata.elo}</p>
                
//                 {!isOnline && !gameOver && disconnectPlayer === playerdata.color && (
//                   <p className="font-sans text-yellow-500 hidden sm:text-l sm:flex">
//                     Auto resign in {timer}s
//                   </p>
//                 )}

//                 {gameOver && winner && (
//                   <img className="size-4 sm:size-6" src="/src/assets/images/winner.png" alt="Winner" />
//                 )}
//               </div>
//               <div className="flex text-white">
//                 {getPieces(playerdata.pieces).map((p) => (
//                   <span
//                     key={p.id}
//                     style={{ fontFamily: '"Noto Sans Symbols 2", sans-serif' }}
//                     className="text-sm sm:text-xl"
//                   >
//                     {p.piece}
//                   </span>
//                 ))}
//                 <div className="text-gray-400 font-serif pl-2 text-sm sm:text-xl">
//                   {getPoint(playerdata.pieces, color) > 0 ? "+" + getPoint(playerdata.pieces, color) : ""}
//                 </div>
//               </div>
//             </div>
//           </div>
//           <PlayerClock color={color ? "white" : "black"} />
//         </>
//       ) : (
//         <div className="w-full flex">
//           <div className="size-12">
//             <Skeleton height={40} width={40} />
//           </div>
//           <div className="w-full pl-2 pr-2">
//             <Skeleton height={25} />
//             <Skeleton height={15} />
//           </div>
//           <div>
//             <Skeleton width={100} height={40} />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



import { useEffect, useState } from "react";
import { usePlayer } from "../../store/playerStore";
import { useBoardStore } from "../../store/boardStore";
import { useGameStore } from "../../store/gameStore";

import { Chess } from "chess.js";
import { setStatusStore, useStatusStore } from "../../store/StatusStore";

import Skeleton from 'react-loading-skeleton'
import PlayerImage from "../PlayerComponents/PlayerImage";
import PlayerClock from "../PlayerComponents/PlayerClock";
import { useSignal } from "@preact/signals-react";
import { useSignal } from "@preact/signals-react";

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

  const blackCapture = useBoardStore.getState().blackCapture;
  const whiteCapture = useBoardStore.getState().whiteCapture;

  if (!pieces || !Array.isArray(pieces))
    return;

  let point = 0;

  if (color) {
    const opponent = blackCapture;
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
    const opponent = whiteCapture;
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

export function format(mytime) {
  if (mytime < 0) {
    return "00:00";
  }
  if (Number(mytime) <= 3600000) {
    const min = Math.floor(mytime / 60000);
    const sec = Math.floor((mytime % 60000) / 1000);
    if (min <= 0) {
      const mil = Math.floor((mytime % 1000) / 100);
      return `${String(min).padStart(1, '0')}:${String(sec).padStart(2, '0')}.${String(mil).padStart(1, '0')}`;
    }
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  else if (Number(mytime) > 3600000 && Number(mytime) <= 86400000) {
    const hr = Math.floor(mytime / 60000);
    const min = Math.floor((mytime % 60000) / 1000);
    return `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  }
  else if (Number(mytime) > 86400000) {
    const day = Math.floor(mytime / 86400000);
    const hr = Math.floor((mytime % 86400000) / 3600000);
    const min = Math.floor((mytime % 3600000) / 60000);
    const sec = Math.floor((mytime % 60000) / 1000);
    return `${String(day).padStart(2, '0')}ᴅ:${String(hr).padStart(2, '0')}ʜ:${String(min).padStart(2, '0')}ᴍ:${String(sec).padStart(2, '0')}ꜱ`;
  }
}


// export default function Players({ color }) {

//   const { whitePlayer, blackPlayer } = usePlayer();

//   const whiteCapture = useBoardStore(state => state.whiteCapture);
//   const blackCapture = useBoardStore(state => state.blackCapture);
//   const status = useStatusStore(state => state.status);
//   const Cplayer = useStatusStore(state => state.player);
//   const remindToAbort = useStatusStore(state => state.time);
//   const PlayerWinner = useGameStore(state => state.winner);
//   const GameStatus = useGameStore(state => state.status);
//   const turn = useBoardStore(state => state.fen.split(" ")[1]);
//   const [timer, setTimer] = useState(30);
//   const [isOnline, setIsOnline] = useState(true);

//   let gameOver = false;
//   let winner = false;
//   let abort = false;

//   useEffect(() => {
//     if (remindToAbort != null) {
//       setTimer(remindToAbort);
//     }
//   }, [remindToAbort]);

//   const isThisPlayerDisconnected = (status === "disconnect" && ((color && Cplayer === "white") || (!color && Cplayer === "black")));

//   useEffect(() => {
//     let clock;
//     if (isThisPlayerDisconnected) {
//       setIsOnline(false);
//       clock = setInterval(() => {
//         setTimer((prev) => (prev > 0 ? prev - 1: 0));
//       }, 1000);
//     }
//     else {
//       setIsOnline(true);
//       setTimer(30);
//     }
//     return () => {
//       if (clock) clearInterval(clock);
//     };
//   }, [isThisPlayerDisconnected])

//   if (((GameStatus == "FINISHED" || GameStatus == "DRAW") && PlayerWinner != null)) {
//     gameOver = true;
//   }

//   if (GameStatus == "DRAW") {
//     gameOver = true;
//     winner = true;
//   }

//   let playerdata;

//   if (color) {
//     playerdata = {
//       username: whitePlayer.username,
//       elo: whitePlayer.elo,
//       image: whitePlayer.image,
//       color: color,
//       pieces: whiteCapture
//     };
//   }
//   if (!color) {
//     playerdata = {
//       username: blackPlayer.username,
//       elo: blackPlayer.elo,
//       image: blackPlayer.image,
//       color: color,
//       pieces: blackCapture
//     };
//   }


//   return (
//     <div className="flex justify-between items-center overflow-clip w-full">
//       {playerdata.username && playerdata.username !== "" ? <>
//         <div className="flex p-1 gap-1">
//           <PlayerImage playerdata={playerdata} online={isOnline} />

//           <div className="flex flex-col">
//             <div className="flex flex-row gap-1 sm:gap-2">
//               <p className="text-white text-sm sm:text-xl">{playerdata.username}</p>
//               <p className="font-sans text-text_secondary text-sm sm:text-sm">{playerdata.elo}</p>
//               <p className="font-sans text-yellow-500 hidden sm:text-l sm:flex">{!isOnline && !gameOver && `Auto resign in ${timer}s`}</p>

//               {gameOver && winner && <img className="size-4 sm:size-6" src="/src/assets/images/winner.png"></img>}
//             </div>
//             <div className="flex text-white">

//               {getPieces(playerdata.pieces).map((p) => {
//                 return <span key={p.id} style={{ fontFamily: '"Noto Sans Symbols 2", sans-serif' }} className={`text-sm sm:text-xl`}>{p.piece}</span>;
//               })}
//               <div className="text-gray-400 font-serif pl-2 text-sm sm:text-xl">
//                 {getPoint(playerdata.pieces, color) > 0 ? "+" + getPoint(playerdata.pieces, color) : ""}
//               </div>
//             </div>
//           </div>
//         </div>
//         <PlayerClock color={color ? "white" : "black"} />
//       </>

//         :

//         <div className="w-full flex">
//           <div className=" size-12">
//             <Skeleton height={40} width={40} ></Skeleton>
//           </div>
//           <div className="w-full pl-2 pr-2">
//             <Skeleton height={25}></Skeleton>
//             <Skeleton height={15}></Skeleton>
//           </div>
//           <div>
//             <Skeleton width={100} height={40}></Skeleton>
//           </div>
//         </div>}
//     </div>
//   )
// }

export default function Players({ color }) {
  const { whitePlayer, blackPlayer } = usePlayer();

  const whiteCapture = useBoardStore((state) => state.whiteCapture);
  const blackCapture = useBoardStore((state) => state.blackCapture);
  const status = useStatusStore((state) => state.status);
  const Cplayer = useStatusStore((state) => state.player);
  const PlayerWinner = useGameStore((state) => state.winner);
  const GameStatus = useGameStore((state) => state.status);

  const localStatus = localStorage.getItem("status");
  const localTime = localStorage.getItem("time");
  const isDisconnected = (status === "disconnect" || localStatus === "disconnect");
  const isOnline = !isDisconnected;
  const disconnectPlayer = Cplayer ? Cplayer : localStorage.getItem("player");

  const [timer, setTimer] = useState(() => {
    if (localTime && isDisconnected) {
      const save = Math.floor((Date.now() - Number(localTime)) / 1000);
      return Math.max(0, 30 - save);
    }
    return 30;
  });

  let gameOver = false;
  let winner = false;

  useEffect(() => {
    let clock;
    if (isDisconnected) {
      if (!localStorage.getItem("time")) {
        localStorage.setItem("time", Date.now().toString());
        localStorage.setItem("status", "disconnect");
        localStorage.setItem("player", Cplayer);
      }
      clock = setInterval(() => {
        const lastTime = Number(localStorage.getItem("time"));
        if (!lastTime)
          return;
        const elapsed = Math.floor((Date.now() - lastTime) / 1000);
        const remaind = Math.max(0, 30 - elapsed);

        setTimer(remaind);

        if (remaind <= 0) {
          clearInterval(clock);
          localStorage.removeItem("time");
          localStorage.removeItem("status");
          localStorage.removeItem("player");
        }
      }, 1000);
    }
    else {
      localStorage.removeItem("time");
      localStorage.removeItem("status");
      localStorage.removeItem("player");
      setTimer(30);
    }
    return () => {
      if (clock) clearInterval(clock);
    };
  }, [status, isDisconnected]);

  if ((GameStatus === "FINISHED" || GameStatus === "DRAW") && PlayerWinner != null) {
    gameOver = true;
  }

  if (GameStatus === "DRAW") {
  if (GameStatus === "DRAW") {
    gameOver = true;
    winner = true;
  }

  const playerdata = color
    ? {
      username: whitePlayer.username,
      elo: whitePlayer.elo,
      image: whitePlayer.image,
      color: "white",
      pieces: whiteCapture,
    }
    : {
      username: blackPlayer.username,
      elo: blackPlayer.elo,
      image: blackPlayer.image,
      color: "black",
      pieces: blackCapture,
    };

  return (
    <div className="flex justify-between items-center gap-2 w-full min-h-[3rem]">
      {playerdata.username && playerdata.username !== "" ? (
        <>
          <div className="flex items-center p-1 pr-2 gap-2 min-w-0">
            <PlayerImage playerdata={playerdata} online={isOnline} />

            <div className="flex flex-col min-w-0">
              <div className="flex flex-row items-center gap-1.5 sm:gap-2">
                <p className="text-text_primary text-sm sm:text-lg font-semibold truncate max-w-[8rem] sm:max-w-[12rem]">
                  {playerdata.username}
                </p>
                <p className="font-mono text-text_secondary text-xs sm:text-sm tabular-nums">
                  {playerdata.elo}
                </p>

                {!isOnline && !gameOver && disconnectPlayer === playerdata.color && (
                  <p className="font-mono text-yellow-400 text-xs animate-pulse whitespace-nowrap">
                    auto-resign {timer}s
                  </p>
                )}

                {gameOver && winner && (
                  <img className="size-4 sm:size-5" src="/src/assets/images/winner.png" alt="Winner" />
                )}
              </div>
              <div className="flex items-center leading-none h-5 text-white">
                {getPieces(playerdata.pieces).map((p) => (
                  <span
                    key={p.id}
                    style={{ fontFamily: '"Noto Sans Symbols 2", sans-serif' }}
                    className="text-xs sm:text-base -mr-0.5"
                  >
                    {p.piece}
                  </span>
                ))}
                <span className="text-text_secondary/80 font-mono pl-1.5 text-xs sm:text-sm">
                  {getPoint(playerdata.pieces, color) > 0 ? "+" + getPoint(playerdata.pieces, color) : ""}
                </span>
              </div>
            </div>
          </div>

          <PlayerClock color={color ? "white" : "black"} />
        </>
      ) : (
        <div className="w-full flex items-center gap-2 p-1">
          <div className="size-8 md:size-12 shrink-0">
            <Skeleton height={40} width={40} circle />
          </div>
          <div className="w-full flex flex-col gap-1">
            <Skeleton height={18} width="55%" />
            <Skeleton height={12} width="30%" />
          </div>
          <Skeleton width={80} height={32} />
        </div>
      )}
    </div>
  );
  );
}
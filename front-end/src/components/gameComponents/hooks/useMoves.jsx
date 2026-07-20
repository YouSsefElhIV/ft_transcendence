import { useContext, useState, useEffect } from "react";

import { gameContext } from "../game";

export function useMovesHook(setBTime, setWTime) {
    const { player, setPlayer } = useContext(gameContext);
    const [go, setGo] = useState(-1);
    const allMoves = [];
    const [moves, setMoves] = useState([]);
  
    useEffect(() => {
      if (player.moves && player.moves.length) {
        setMoves(player.moves);
        setGo(player.moves.length - 1);
        setBTime(player.moves[player.moves.length - 1].btime);
        setWTime(player.moves[player.moves.length - 1].wtime);
      }
    }, [player.moves]);
  
    useEffect(() => {
      if (!player.san) return;
      setMoves((prev) => [
        ...prev,
        {
          san: player.san,
          fen: player.fen,
        },
      ]);
      setGo(go + 1);
    }, [player.san]);
  
    let j = 0;
    for (let i = 0; i < moves.length; i++) {
      allMoves.push(
        <div
          key={j}
          className={`grid grid-cols-3 py-1 border-b border-gray-700 ${
            j % 2 === 0 ? "bg-slate-400" : "bg-[#2f406c]"
          }`}
        >
          <span>{j + 1} . </span>
          <span className={`${go === i ? "border-red-600 border-4 w-fit" : ""}`}>
            {moves[i].san}
          </span>
          <span
            className={`${go === i + 1 ? "border-red-600 border-4 w-fit" : ""}`}
          >
            {moves[i + 1]?.san || ""}
          </span>
        </div>
      );
      i++;
      j++;
    }
  
    function goFirst() {
      setGo(-1);
      setPlayer((prev) => ({
        ...prev,
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      }));
      setBTime(moves[0].btime);
      setWTime(moves[0].wtime);
    }
  
    function goEnd() {
      setGo(moves.length - 1);
      setPlayer((prev) => ({
        ...prev,
        fen: moves[moves.length - 1].fen,
      }));
      setBTime(moves[moves.length - 1].btime);
      setWTime(moves[moves.length - 1].wtime);
    }
  
    function goLeft() {
      if (go <= 0) return;
      setGo((prev) => prev - 1);
      setPlayer((prev) => ({
        ...prev,
        fen: moves[go - 1].fen,
      }));
      setBTime(moves[go - 1].btime);
      setWTime(moves[go - 1].wtime);
    }
    function goRghit() {
      if (go >= moves.length - 1) return;
      setGo((prev) => prev + 1);
      setPlayer((prev) => ({
        ...prev,
        fen: moves[go + 1].fen,
      }));
      setBTime(moves[go + 1].btime);
      setWTime(moves[go + 1].wtime);
    }
  
    return {
      moves,
      go,
      goFirst,
      goEnd,
      goLeft,
      goRghit,
    };
  }
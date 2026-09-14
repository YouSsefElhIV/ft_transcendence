import { useState, useEffect } from "react";

import { resetBoard, setBoard, useBoardStore, setGo } from "../../../store/boardStore";
import { useGameStore } from "../../../store/gameStore";
import { Chess } from "chess.js";

export function useMovesHook() {
    // const [go, setGo] = useState(-1);
    const go = useBoardStore(state => state.go);
    const moves = useBoardStore(state => state.moves);
    const gameStatus = useGameStore(state => state.status);
    // const [moves, setMoves] = useState([]);

  
    useEffect(() => {
      if (moves && moves.length != 0) {
        setGo(moves.length - 1);
      }
    }, [moves]);
  
    function goFirst() {
      setGo(-1);
      if (gameStatus == "FINISH") {
        resetBoard();
      }
      else if (gameStatus == "PLAYING") {
        setBoard({
          fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
          from: "",
          to: "",
          isGhost: true,
        })
      }
    }
  
    function goEnd() {
      setGo(moves.length - 1);
      if (gameStatus == "FINISH") {
        board = new Chess(moves[moves.length - 1].fen);
        setBoard({
          fen: moves[moves.length - 1].fen,
          from: moves[moves.length - 1].from,
          to: moves[moves.length - 1].to,
          whiteCapture: moves[moves.length - 1].whiteCapture,
          blackCapture: moves[moves.length - 1].blackCapture,
          blackTime: moves[moves.length - 1].blackTime,
          whiteTime: moves[moves.length - 1].whiteTime,
          turn: board.turn(),
          isGhost: false,
        })
      }
      if (gameStatus == "PLAYING") {
        setBoard({
          fen: moves[moves.length - 1].fen,
          from: moves[moves.length - 1].from,
          to: moves[moves.length - 1].to,
          isGhost: false,
        })
      }

    }
  
    function goLeft() {
      if (go <= 0)
        return;
      setGo(go - 1);
      if (gameStatus == "PLAYING") {
        setBoard({
          fen: moves[go - 1].fen,
          from: moves[go - 1].from,
          to: moves[go - 1].to,
          isGhost: true,
        });
      }
      if (gameStatus == "FINISH") {
        const board = Chess(moves[go - 1].fen);
        setBoard({
          fen: moves[go - 1].fen,
          from: moves[go - 1].from,
          to: moves[go - 1].to,
          whiteCapture: moves[go - 1].whiteCapture,
          blackCapture: moves[go - 1].blackCapture,
          blackTime: moves[go - 1].blackTime,
          whiteTime: moves[go - 1].whiteTime,
          turn: board.turn(),
          isGhost: true,
        })
      }
    }

    function goRghit() {
      let ghost = true;
      if (go >= moves.length - 1)
        return;
      if (go == moves.length - 2)
        ghost = false;
      setGo(go + 1);
      if (gameStatus == "PLAYING") {
        setBoard({
          fen: moves[go + 1].fen,
          from: moves[go + 1].from,
          to: moves[go + 1].to,
          isGhost: ghost
        });
      }
      if (gameStatus == "FINISH") {
        const board = new Chess(moves[go + 1].fen);
        setBoard({
          fen: moves[go + 1].fen,
          from: moves[go + 1].from,
          to: moves[go + 1].to,
          whiteCapture: moves[go + 1].whiteCapture,
          blackCapture: moves[go + 1].blackCapture,
          blackTime: moves[go + 1].blackTime,
          whiteTime: moves[go + 1].whiteTime,
          turn: board.turn(),
          isGhost: true,
        })
      }
    }
  
    return {
      moves,
      goFirst,
      goEnd,
      goLeft,
      goRghit,
    };
  }
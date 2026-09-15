import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { setWhitePlayer, setBlackPlayer, setUserName, setPlayerMessage, setIsBanned } from "../../../store/playerStore";
import { setBoard, setTime, useBoardStore } from "../../../store/boardStore";
import drawDialog from "../dialog/drawDialog";
import { setGame, setSpectators, setStatus, setWinner, useGameStore } from "../../../store/gameStore";
import { resetStatus, setStatusMessage, setStatusStore, useStatusStore } from "../../../store/StatusStore";
import { Chess } from "chess.js";

const stat = {
    status: "",
    player: "", // "w" or "b"
    time: "",
    winner: "",
  };

export default function useGame(gameId, endRef) {


  const { Websocket, connect } = useWebsocket();
  const board = useBoardStore();
  const id = useGameStore(state => state.id);
  const status = useStatusStore(state => state.status);


  const fen = useBoardStore(state => state.fen);
  const whiteTime = useBoardStore(state => state.whiteTime);
  const blackTime = useBoardStore(state => state.blackTime);

    useEffect(() => {
        if (!board.blackTime || !board.whitTime)
            return;
        setTime("white", Number(board.whitTime, 10));
        setTime("black", Number(board.blackTime, 10));
    }, [board.blackTime, board.whitTime]);

    useEffect(() => {
        const login = async() => {
            try {
                const response = await axios.post(
                    "http://localhost:8080/api/v1/game/start",
                    {
                        id: gameId.gameid,
                    },
                    {
                        withCredentials: true,
                    }
                );
                // const data = JSON.parse(response.data);
                // if (!response.data.id) {
                //   nav("/home");
                // }



                const game = {
                  id: response.data.id,
                  gameType: response.data.game_type,
                  time: "Null",
                  status: response.data.status,
                  winner: response.data.winner,
                  spectators: response.data.spectators,
                }
                console.log(response.data);
                setGame(game);
                setPlayerMessage(response.data.message);

                // const board = {
                //   fen: response.data.fen,
                //   from: response.data.from,
                //   to: response.data.to,
                //   whiteCapture: response.data.whiteCapture,
                //   blackCapture: response.data.blackCapture,
                //   san: response.data.from,
                //   moves: response.data.moves,
                //   blackTime: response.data.btime,
                //   whitTime: response.data.wtime,
                // }

                setBoard({
                  fen: response.data.fen,
                  from: response.data.from || "",
                  to: response.data.to || "",
                  whiteCapture: response.data.whiteCapture || [],
                  blackCapture: response.data.blackCapture || [],
                  san: response.data.san || "",
                  moves: response.data.moves || [],
                  blackTime: Number(response.data.btime),
                  whiteTime: Number(response.data.wtime),
              });

                const Wplayer = {
                  username : response.data.wusername,
                  image: response.data.wimage,
                  elo: response.data.welo,
                  isYou: response.data.you === "white",
                }
                const Bplayer = {
                  username: response.data.busername,
                  image: response.data.bimage,
                  elo: response.data.belo,
                  isYou: response.data.you === "black"
                }
                setWhitePlayer(Wplayer);
                setBlackPlayer(Bplayer);
                setUserName(response.data.username);
            } catch (error) {
                // if (axios.isAxiosError(error)) {
                //   nav("/login");
                // }
            }
        };
        login();
    }, [gameId.gameid]);

    useEffect(() => {
        if (
            (status === "FINISHED" || status === "DRAW" || status === "ABORTED") &&
            endRef.current &&
            !endRef.current.open
        ) {
            endRef.current.showModal();
        }
    }, [status]);

    useEffect(() => {
        if (!connect || id == 0)
          return;
        const subStatus = Websocket.subscribe(
          `/topic/game/${id}/status`,
          (msg) => {
            const body = JSON.parse(msg.body);
            if (body.status == "spectators") {
              setSpectators(body.count);
            }
            if (body.status == "FINISHED") {
              // let newstat = {
              //   winner: body.winner,
              //   status: body.status,
              // };
              
              // setPlayer((prev) => ({
              //   ...prev,
              //   status: body.status,
              //   winner: body.winner,
              //   btime: body.btime,
              //   wtime: body.wtime,
              //   san: body.san,
              // }));
              setStatus(body.status);
              setWinner(body.winner);
              setTime("black", body.btime);
              setTime("white", body.wtime);
              setStatusMessage(body.message);

              endRef.current.open
                ? endRef.current.close()
                : endRef.current.showModal();
            }
            if (body.status == "DRAW") {
              // setPlayer((prev) => ({
              //   ...prev,
              //   status: body.status,
              //   btime: body.btime,
              //   wtime: body.wtime,
              //   san: body.san,
              // }));

              setStatus("DRAW");
              setTime("black", body.btime);
              setTime("white", body.wtime);

            }
            if (body.status == "disconnect") {
              let newstat = {
                player: body.player,
                status: body.status,
                time: body.time,
              };
              setStatusStore(newstat);
            }
            if (body.status == "connected") {
              let newstat = {
                player: body.player,
                status: body.status,
              };
              setStatusStore(newstat);
            }
            if (body.status == "autoAbort") {
              resetStatus();
              setStatusStore({
                status: body.status,
                time: body.time,
              })
            }
            if (body.status == "ABORTED") {
              resetStatus();
              setStatusStore({
                status: body.status,
                message: body.message,
              });
            }
            if (body.status == "PLAYING") {
              resetStatus();
              setStatusStore({
                status: body.status
              })
            }
          }
        );
        const subprivet = Websocket.subscribe(
          `/private/topic/game/${id}/status`,
          (msg) => {
            const body = JSON.parse(msg.body);
            if (body.status == "draw") {
              drawDialog();
            }
            if (body.status == "reject") {
              toast.error("Your opponent refused a draw");
            }
            if (body.status == "BLOCK") {
              toast.error(body.message);
            }
            if (body.status == "BANNED") {
              setIsBanned(true);
              toast.error(body.message);
            }
          }
        );
        return () => {
          subStatus.unsubscribe();
          subprivet.unsubscribe();
        };
      }, [connect, id]);

    useEffect(() => {

      if (status === "FINISHED" || status === "DRAW" || status === "ABORTED")
        return;
      const interval = setInterval(() => {
          const board = useBoardStore.getState();
  
  
  
          if (board.turn === "w") {
              setTime("white", Math.max(0, board.whiteTime - 10));
          } else {
              setTime("black", Math.max(0, board.blackTime - 10));
          }
      }, 10);
  
      return () => clearInterval(interval);
  }, [status]);

    // return ({
    //     timeout
    // })
}
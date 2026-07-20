import Board from "./board/board";
import Players from "./players";
import { Moves } from "./moves";
import Chat from "./chat";

import { Client } from "@stomp/stompjs";
import {
  useEffect,
  useState,
  useContext,
  createContext,
  useRef,
  use,
} from "react";
import { useWebsocket } from "../../WebSocket/websocketContext";

import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import drawDialog from "./dialog/drawDialog";

import { Toaster, toast } from "sonner";
import EndDialog from "./dialog/endDialog";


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
  wtime: "",
  whiteCapture: [],
  blackCapture: [],
  player: "",
  time: "",
  winner: "",
  san: "",
  moves: [],
  username: "",
  spectators: 0
};

export const stat = {
  status: "",
  player: "", // "w" or "b"
  time: "",
  winner: "",
};

export const gameContext = createContext();

export default function Game() {
  const nav = useNavigate();

  const gameId = useParams();
  // const [data, setData] = useState(data);


  const [player, setPlayer] = useState(data);
  const [turn, setTurn] = useState("w");

  const [Wtime, setWTime] = useState(player.wtime);
  const [Btime, setBTime] = useState(player.btime);
  const [timeout, setTimeout] = useState(stat);
  const { Websocket, connect } = useWebsocket();

  const endRef = useRef(null);

  useEffect(() => {
    // console.log(player);
    // if (initialized.current)
    //   return;
    if (!player.wtime || !player.btime) return;

    setWTime(Number(player.wtime, 10));
    setBTime(Number(player.btime, 10));
    // initialized.current = true;
  }, [player.wtime, player.btime]);

  useEffect(() => {
    const login = async () => {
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
        // setPlayer(response.data);

        const gameData = {
          ...response.data,
          whiteCapture: response.data.whiteCapture || [],
          blackCapture: response.data.blackCapture || [],
          winner: response.data.winner,
          moves: response.data.moves,
        };

        setPlayer(gameData);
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
      (player.status === "FINISHED" || player.status === "DRAW") &&
      endRef.current &&
      !endRef.current.open
    ) {
      endRef.current.showModal();
    }
  }, [player.status]);

  useEffect(() => {
    if (!connect || !player.id)
      return;
    const subStatus = Websocket.subscribe(
      `/topic/game/${player.id}/status`,
      (msg) => {
        const body = JSON.parse(msg.body);
        if (body.status == "spectators") {
          console.log( body)
          setPlayer((prev) => ({
            ...prev,
            spectators : body.count
          }))
        }
        if (body.status == "FINISHED") {
          let newstat = {
            winner: body.winner,
            status: body.status,
          };
          setPlayer((prev) => ({
            ...prev,
            status: body.status,
            winner: body.winner,
            btime: body.btime,
            wtime: body.wtime,
            san: body.san,
          }));
          setTimeout(newstat);
          endRef.current.open
            ? endRef.current.close()
            : endRef.current.showModal();
        }
        if (body.status == "DRAW") {
          let newstat = {
            status: body.status,
          };
          setPlayer((prev) => ({
            ...prev,
            status: body.status,
            btime: body.btime,
            wtime: body.wtime,
            san: body.san,
          }));
          setTimeout(newstat);
        }
        if (body.status == "disconnect") {
          let newstat = {
            player: body.player,
            status: body.status,
            time: body.time,
          };
          setTimeout(newstat);
        }
        if (body.status == "connected") {
          let newstat = {
            player: body.player,
            status: body.status,
          };
          setTimeout(newstat);
        }
      }
    );
    const subprivet = Websocket.subscribe(
      `/private/topic/game/${player.id}/status`,
      (msg) => {
        const body = JSON.parse(msg.body);
        console.log(body);
        if (body.status == "draw") {
          drawDialog(Websocket, connect, player);
        }
        if (body.status == "reject") {
          console.log("############");
          toast.error("Your opponent refused a draw");
        }
      }
    );
    return () => {
      subStatus.unsubscribe();
      subprivet.unsubscribe();
    };
  }, [connect, player.id]);


  const color = player.you;
  let opponent;
  let opTime;
  let myTime;
  if (color === "black") {
    opponent = "white";
    opTime = Wtime;
    myTime = Btime;
  } else {
    opponent = "black";
    opTime = Btime;
    myTime = Wtime;
  }

  // console.log(player);
  useEffect(() => {
    const interval = setInterval(() => {
      if (player.status != "FINISHED") {
        if (turn === "w" && timeout.status != "FINISHED") {
          setWTime((prev) => Math.max(0, prev - 1000));
        }

        if (turn === "b" && timeout.status != "FINISHED") {
          setBTime((prev) => Math.max(0, prev - 1000));
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [turn, player]);

  return (
    <>
      <Toaster theme="dark" />
      <gameContext.Provider value={{ player, timeout, setPlayer }}>
        <div className="grid xl:grid-cols-3 bg-gradient-to-tr from-[#222e4a] to-[#121829] w-full min-h-screen xl:h-full xl:gap-1">
          <div className="flex justify-center items-center h-full col-span-2 ">
            <div className="border-2 border-gray-700 rounded-xl max-h-full max-w-fit">
              <Players color={opponent} turn={turn} time={opTime} />
              <div className="aspect-square max-h-[80svh]">
                <Board
                  turn={turn}
                  setTurn={setTurn}
                  setPlayer={setPlayer}
                  setBtime={setBTime}
                  setWtime={setWTime}
                />
              </div>
              <Players color={color} turn={turn} time={myTime} />
            </div>
          </div>

          <div className="w-screen xl:w-full grid xl:grid-rows-2 h-screen xl:pr-5 xl:gap-2 overflow-hidden">
            <Moves setBTime={setBTime} setWTime={setWTime} />

            <Chat setBTime={setBTime} setWTime={setWTime}/>
          </div>
        </div>

        {/* <DrawDialog dialogRef={dialogRef}></DrawDialog> */}
        <EndDialog endRef={endRef}></EndDialog>
      </gameContext.Provider>
    </>
  );
}

import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useWebsocket } from "../../../WebSocket/websocketContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { setWhitePlayer, setBlackPlayer, setUserName, setPlayerMessage, setIsBanned, setBlackElo, setWhiteElo } from "../../../store/playerStore";
import { setBoard, setTime, useBoardStore } from "../../../store/boardStore";
import drawDialog from "../dialog/drawDialog";
import { setGame, setGameMessage, setGameStatus, setSpectators, setWinner, useGameStore } from "../../../store/gameStore";
import { resetStatus, setStatusMessage, setStatusStore, useStatusStore } from "../../../store/StatusStore";
import { Chess } from "chess.js";
import { isTrue, setBoardPosition, setGameSetting, useGameSettingStore } from "../../../store/gameSettingStore";
import api from "../../AuthComponents/axiosInstance";
import { isTrue, setBoardPosition, setGameSetting, useGameSettingStore } from "../../../store/gameSettingStore";
import api from "../../AuthComponents/axiosInstance";


const stat = {
  status: "",
  player: "", // "w" or "b"
  time: "",
  winner: "",
};

export default function useGame(gameId, gameType, endRef) {


  const { Websocket, connect } = useWebsocket();
  const nav = useNavigate();
  // const status = useStatusStore(state => state.status);
  // const GameStatus = useGameStore(state => state.status);


  // const fen = useBoardStore(state => state.fen);
  // const whiteTime = useBoardStore(state => state.whiteTime);
  // const blackTime = useBoardStore(state => state.blackTime);


  useEffect(() => {
    const login = async () => {
      try {
        const response = await api.post(
          "/api/v1/game/start",
        const response = await api.post(
          "/api/v1/game/start",
          {
            id: gameId,
            type: gameType
          }
        );
        if (!response.data.id) {
          nav("/home");
          return;
        }

        setBoardPosition(response.data.you);
          return;
        }

        setBoardPosition(response.data.you);
        const game = {
          id: response.data.id,
          gameType: response.data.game_type,
          time: "Null",
          status: response.data.status,
          winner: response.data.winner,
          spectators: Number(response.data.spectators),
        }
        setGameStatus(response.data.status);
        setGameMessage(response.data.message);



        setGame(game);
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
          go: response.data.moves?.length - 1 || -1,
        });

        const Wplayer = {
          username: response.data.wusername,
          image: response.data.wimage,
          elo: response.data.welo,
          isYou: response.data.you === "white",
          win: response.data.wwin,
          draw: response.data.wdraw,
          los: response.data.wlose
        }
        const Bplayer = {
          username: response.data.busername,
          image: response.data.bimage,
          elo: response.data.belo,
          isYou: response.data.you === "black",
          win: response.data.bwin,
          draw: response.data.bdraw,
          los: response.data.blose
        }
        if (Wplayer.isYou || Bplayer.isYou && response.data.status != "FINISHED") {
        if (Wplayer.isYou || Bplayer.isYou && response.data.status != "FINISHED") {
          const mess = `winne ${Wplayer.isYou ? Wplayer.win : Bplayer.win} / draw ${Wplayer.isYou ? Wplayer.draw : Bplayer.draw} / los ${Wplayer.isYou ? Wplayer.los : Bplayer.los}`
          setPlayerMessage(mess);
        }
        console.log(response.data);
        
        // if (response.data.playerstatus === "disconnect") {

        //   let newstat = {
        //     player: response.data.player,
        //     status: response.data.playerStatus,
        //     time: response.data.playerTime,
        //   };
        //   setStatusStore(newstat);
        //   localStorage.setItem("status", "disconnect");
        //   localStorage.setItem("player", response.data.player);
        //   localStorage.setItem("time", response.data.playerTime);
        // }

        
        // if (response.data.playerstatus === "disconnect") {

        //   let newstat = {
        //     player: response.data.player,
        //     status: response.data.playerStatus,
        //     time: response.data.playerTime,
        //   };
        //   setStatusStore(newstat);
        //   localStorage.setItem("status", "disconnect");
        //   localStorage.setItem("player", response.data.player);
        //   localStorage.setItem("time", response.data.playerTime);
        // }

        setWhitePlayer(Wplayer);
        setBlackPlayer(Bplayer);
        setUserName(response.data.username);
      } catch (error) {
        toast.info("Game not started yet, trying to recover…");
        nav("/home");
      }
    };

    const settings = async () => {
      try {
        const setting = await api.post(
          "/api/v1/game/setting",
          {
            id: gameId,
            type: gameType
          }
        );
        // const data = JSON.parse(setting.data);

        const data = setting.data;


        setGameSetting({
          premove: isTrue(data.preMove),
          auto_Queen: isTrue(data.autoQueen),
          sound_effects: isTrue(data.soundEffect),
          legalMoves: isTrue(data.legalMoves),
          animation: isTrue(data.animation)
        })
      }
      catch (e) {
        // nav("/zisss");
        console.log(e);

      }
    }

    const wait = async () => {
      try {
        if (localStorage.getItem("status"))
          setStatusStore("disconnect");
        await login();
        await settings();
      } catch(e) {}
    }
    wait();
    }

    const wait = async () => {
      try {
        if (localStorage.getItem("status"))
          setStatusStore("disconnect");
        await login();
        await settings();
      } catch(e) {}
    }
    wait();
  }, [gameId, gameType]);


  useEffect(() => {
    if (!connect)
      return;
    const subStatus = Websocket.subscribe(
      `/topic/game/${gameType}/${gameId}/status`,
      (msg) => {
        const body = JSON.parse(msg.body);
        console.log(body);
        if (body.status == "spectators") {
          setSpectators(Number(body.count));
        }
        if (body.status == "FINISHED") {
          setGameStatus(body.status);
          setWinner(body.winner);
          setGameMessage(body.message);

          localStorage.removeItem("time");
          localStorage.removeItem("status");
          localStorage.removeItem("player");

          localStorage.removeItem("time");
          localStorage.removeItem("status");
          localStorage.removeItem("player");

          endRef.current.open
            ? endRef.current.close()
            : endRef.current.show();
        }
        if (body.status == "DRAW") {

          setGameStatus("FINISHED"); // old DRAW
          setGameStatus("FINISHED"); // old DRAW
          setGameMessage(body.message);

          localStorage.removeItem("time");
          localStorage.removeItem("status");
          localStorage.removeItem("player");

          localStorage.removeItem("time");
          localStorage.removeItem("status");
          localStorage.removeItem("player");
        }
        if (body.status == "disconnect") {
          let newstat = {
            player: body.player,
            status: body.status,
            time: body.time,
          };
          setStatusStore(newstat);
          // localStorage.setItem("status", body.status);
          // localStorage.setItem("time", Date.now().toString());
          // localStorage.setItem("player", body.player);
          // localStorage.setItem("status", body.status);
          // localStorage.setItem("time", Date.now().toString());
          // localStorage.setItem("player", body.player);
        }
        if (body.status == "connected" || body.status == "connect") {
          let newstat = {
            player: body.player,
            status: body.status,
          };
          setStatusStore(newstat);
          try {
            localStorage.removeItem("status");
            localStorage.removeItem("player");
            localStorage.removeItem("time");
          } catch (e) { }
          try {
            localStorage.removeItem("status");
            localStorage.removeItem("player");
            localStorage.removeItem("time");
          } catch (e) { }
        }
        if (body.status == "autoAbort") {
          resetStatus();
          setStatusStore({
            status: body.status,
            time: body.time,
          })
        }
        if (body.status === "ABORTED") {
          resetStatus();
          // setStatusStore({
          //   status: body.status,
          //   message: body.message,
          // });
          setGameStatus("ABORTED");
          setGameMessage(body.message);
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
      `/private/topic/game/${gameType}/${gameId}/status`,
      (msg) => {
        const body = JSON.parse(msg.body);
        if (body.status == "draw") {
          drawDialog(connect, Websocket);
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
  }, [connect, gameId]);


  // return ({
  //     timeout
  // })
}
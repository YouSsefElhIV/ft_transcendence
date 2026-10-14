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
import { setBoardPosition, setGameSetting, useGameSettingStore } from "../../../store/gameSettingStore";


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
        const response = await axios.post(
          "http://localhost:8080/api/v1/game/start",
          {
            id: gameId,
            type: gameType
          },
          {
            withCredentials: true,
          }
        );
        // const data = JSON.parse(response.data);
        if (!response.data.id) {
          nav("/home");
        }
        try {
        const setting = await axios.post(
          "http://localhost:8080/api/v1/game/setting",
          {
            id: gameId,
            type: gameType
          },
          {
            withCredentials: true,
          }
        );

        setGameSetting({
          boardPosition: response.data.you,
          premove: setting.data.preMove,
          auto_Queen: setting.data.autoQueen,
          sound_effects: setting.data.soundEffect,
          legalMoves: setting.data.legalMoves,
          animation: setting.data.animation
        })
        console.log(setting.data);
      } catch (e) {

      }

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
        // setPlayerMessage(response.data.message);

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
          go: response.data.moves?.length - 1 || -1,
        });

        const Wplayer = {
          username: response.data.wusername,
          image: response.data.wimage,
          elo: response.data.welo,
          isYou: response.data.you === "white",
          // rapidElo: response.data.weloRapid,
          // blitzElo: response.data.weloBlitz,
          // bulletElo: response.data.weloBullet,
          win: response.data.wwin,
          draw: response.data.wdraw,
          los: response.data.wlose
        }
        const Bplayer = {
          username: response.data.busername,
          image: response.data.bimage,
          elo: response.data.belo,
          isYou: response.data.you === "black",
          // rapidElo: response.data.beloRapid,
          // blitzElo: response.data.beloBlitz,
          // bulletElo: response.data.beloBullet,
          win: response.data.bwin,
          draw: response.data.bdraw,
          los: response.data.blose
        }
        if (Wplayer.isYou || Bplayer.isYou) {
          const mess = `winne ${Wplayer.isYou ? Wplayer.win : Bplayer.win} / draw ${Wplayer.isYou ? Wplayer.draw : Bplayer.draw} / los ${Wplayer.isYou ? Wplayer.los : Bplayer.los}`
          setPlayerMessage(mess);
        }
        console.log(response.data);
        setWhitePlayer(Wplayer);
        setBlackPlayer(Bplayer);
        setUserName(response.data.username);
      } catch (error) {
        // if (axios.isAxiosError(error)) {
        //   nav("/login");
        // }
        // endRef.current.show()
        console.log(axios.isAxiosError(error));
        // toast.error("Failed to load game data");
        // nav("/404");
      }
    };
    login();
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
          // setBlackElo(body.belo);
          // setWhiteElo(body.welo);

          endRef.current.open
            ? endRef.current.close()
            : endRef.current.show();
        }
        if (body.status == "DRAW") {

          setGameStatus("DRAW");
          // setTime("black", body.btime);
          // setTime("white", body.wtime);
          setGameMessage(body.message);
          // setBlackElo(body.Belo);
          // setWhiteElo(body.Welo);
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
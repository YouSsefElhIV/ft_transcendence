import { useNavigate } from "react-router-dom";
import { useWebsocket } from "./websocketContext";
import { useEffect } from "react";
import { toast } from "sonner";
import { setCancelChallenge } from "../store/notificationStore";

export default function MatchmakingListener() {
  const { Websocket, connect, session } = useWebsocket();
  const nav = useNavigate();

  useEffect(() => {
    if (!connect) return;

    const sub = Websocket.subscribe("/private/queue/matchmaking", (msg) => {
      try {
        const body = JSON.parse(msg.body);

        if (body.status === "FOUND") {
          nav(`/game/${body.type}/${body.id}`, { replace: true });
        } else if (body.status === "SEARCHING") {
          toast.info("Searching for an opponent...");
        } else if (body.status === "CANCEL") {
          if (body.message === "Rematch") {
            toast.info("The Challenge is Cancled!");

            setCancelChallenge(true);
          } else
            toast.info("Search cancelled");
        }
      } catch (e) {
      }
    });

    return () => {
      try {
        sub.unsubscribe();
      } catch {
      }
    };
  }, [connect, Websocket, nav, session]);

  return null;
}

export function joinMatchmaking(Websocket, connect, type, min, sec) {
  if (!connect)
    return false;
  if (!["rapid", "blitz", "bullet", "custom"].includes(type))
    return false;
  const data = {
    gameType: type,
    min: Number(min),
    sec: Number(sec),
  }
  Websocket.publish("/app/matchmaking/join", data);
  return (true);
}

export function cancelMatchmaking(Websocket, connect, type, min, sec) {
  if (!connect)
    return false;
  const data = {
    gameType: type,
    min: Number(min),
    sec: Number(sec),
  }
  Websocket.publish("/app/matchmaking/cancel", data);
  return true;
}
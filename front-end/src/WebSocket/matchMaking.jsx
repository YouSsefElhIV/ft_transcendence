// export default function matchMicking(Websocket, connect, nav, type) {

import { useNavigate } from "react-router-dom";
import { useWebsocket } from "./websocketContext";
import { useEffect } from "react";
import { toast } from "sonner";
import { setCancelChallenge } from "../store/notificationStore";

//   if (!connect)
//     return;
//   const sub = Websocket.subscribe("/private/queue/matchmaking", (match) => {
//     // console.log("I reseve this ==> " + match.body);
//     // const body = JSON.parse(match.body);
//     // if (body.status == "FOUND") {
//     //   // Websocket.unsubscribe();
//     //   nav(`/game/${body.type}/${body.id}`);
//     //   sub.unsubscribe();
//     // }
//     try {
//       const body = JSON.parse(msg.body);

//       if (body.status === "FOUND") {
//         // replace:true so Back doesn't bounce through the intermediate page
//         nav(`/game/${body.type}/${body.id}`, { replace: true });
//       } else if (body.status === "SEARCHING") {
//         toast.info("Searching for an opponent...");
//       } else if (body.status === "CANCEL") {
//         toast.info("Search cancelled");
//       }
//     } catch (e) {
//       console.error("matchmaking message error", e);
//     }
//   });
//   Websocket.publish("/app/matchmaking/join", {
//     type: type
//   });
//   return (() => sub.unsubscribe());
// }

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
        console.error("matchmaking message error", e);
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

export function joinMatchmaking(Websocket, connect, type, min, sec, gameType) { // min in secound 1m => 60s
  if (!connect)
    return false;
  if (!["rapid", "blitz", "bullet", "custom"].includes(type))
    return false;
  // if (type === "custom") {
  const data = {
    gameType: type,
    min: Number(min), // sec
    sec: Number(sec), // sec
    // gameType: gameType
  }
  Websocket.publish("/app/matchmaking/join", data);
  return (true);
  // }
  // else {
  //   Websocket.publish("/app/matchmaking/join", { type });
  // }
  // return true;
}

export function cancelMatchmaking(Websocket, connect, type, min, sec) {
  if (!connect)
    return false;
  const data = {
    gameType: type,
    min: Number(min), // sec
    sec: Number(sec), // sec
  }
  Websocket.publish("/app/matchmaking/cancel", data);
  return true;
}
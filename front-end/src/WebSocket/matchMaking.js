export default function matchMicking(Websocket, connect, nav, type) {

    if (!connect)
        return;
  const sub = Websocket.subscribe("/private/queue/matchmaking", (match) => {
    console.log("I reseve this ==> " + match.body);
    const body = JSON.parse(match.body);
    if (body.status == "FOUND") {
      // Websocket.unsubscribe();
      nav(`/game/${body.type}/${body.id}`);
    }
  });
  Websocket.publish("/app/matchmaking/join", {
    type: type
  });
  return (() => sub.unsubscribe());
}
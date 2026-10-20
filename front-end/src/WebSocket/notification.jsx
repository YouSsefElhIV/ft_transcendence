import { useEffect } from "react";
import { useWebsocket } from "./websocketContext";
import { toast } from "sonner";
import { setNotificationType } from "../store/notificationStore";
import { useNavigate } from "react-router-dom";
import { play } from "../utils/audio";
import { isTrue, useGameSettingStore } from "../store/gameSettingStore";


export function Notification() {

    const { Websocket, connect } = useWebsocket();
    const nav = useNavigate();
    const sound_effects = useGameSettingStore(state => state.sound_effects);

    function autoCancel(body) {
        Websocket.publish("/app/notification", {
            type: "reject",
            user: body.user,
            gameType: body.gameType
        })
    }

    function accept(body) {
        Websocket.publish("/app/notification", {
            type: "accept",
            user: body.user,
            gameType: body.gameType
        });

        const sub = Websocket.subscribe("/private/queue/matchmaking", (match) => {
            console.log("I reseve this ==> " + match.body);
            const body = JSON.parse(match.body);
            if (body.status == "FOUND") {
                // Websocket.unsubscribe();
                nav(`/game/${body.type}/${body.id}`);
                sub.unsubscribe();
            }

        });
    }

    useEffect(() => {
        if (!connect)
            return;

        const sub = Websocket.subscribe("/private/topic/notification", (msg) => {
            // console.log(JSON.parse(msg.body));
            const body = JSON.parse(msg.body);
            setNotificationType(body.type);
            if (isTrue(sound_effects))
                play("notificaion");
            if (body.type === "match") {
                toast(body.user + " send you a challeng !", {
                    position: "top-center", action: {
                        label: "Accept",
                        onClick: () => accept(body)
                    },
                    cancel: {
                        label: "Cancel",
                        onClick: () => autoCancel(body)
                    },
                    duration: 10000,
                    onAutoClose: () => {
                        Websocket.publish("/app/notification", {
                            type: "reject",
                            user: body.user,
                            gameType: body.gameType
                        })
                    }
                });
            }
            else if (body.type === "reject") {
                toast.error(body.user + " refuse the Challenge");
            }
            else if (body.type === "removeFriend") {
                toast.success("You and " + body.user + " are no longer friends");
            }
            else if (body.type === "addFriend") {
                toast.success("You and " + body.user + " are friends now!");
            }
            else if (body.type === "rejectFriend") {
                toast.error(body.user + " reject your request");
            }
            else if (body.type === "friendRequest") {
                toast.info(body.user + " send you a friends Request", {
                    action: {
                        label: "Accept",
                        
                    },
                    cancel: {
                        label: "Refuse",
                    }
                })
            }
        });

        return () => { sub.unsubscribe(); }

    }, [connect])

    return <></>
}
import { useEffect } from "react";
import { useWebsocket } from "./websocketContext";
import { toast } from "sonner";
import { addSizeOfNotification, setCancelChallenge, setNotificationType } from "../store/notificationStore";
import api from "../components/AuthComponents/axiosInstance";
import { setFriendStatus } from "../store/friendsStore";
import { useNavigate } from "react-router-dom";


export function Notification({ setAuthenticated }) {

    const { Websocket, connect, session } = useWebsocket();
    const nav = useNavigate();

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
            gameType: body.gameType,
            baseTime: body.baseTime,
            additionTime: body.additionTime
        });


    }

    useEffect(() => {
        if (!connect)
            return;

        const sub = Websocket.subscribe("/private/topic/notification", (msg) => {
            const body = JSON.parse(msg.body);
            setNotificationType(body.type);
            if (body.type === "match") {
                addSizeOfNotification();
                const toastId = toast(body.user + " send you a challeng !", {
                    position: "top-center", action: {
                        label: "Accept",
                        onClick: () => {
                            accept(body);
                            toast.dismiss(toastId);
                        }
                    },
                    cancel: {
                        label: "Cancel",
                        onClick: () => {
                            autoCancel(body);
                            toast.dismiss(toastId);
                        }
                    },
                    duration: 5000,
                    onAutoClose: () => {
                        Websocket.publish("/app/notification", {
                            type: "reject",
                            user: body.user,
                            gameType: body.gameType
                        })
                    }
                },
                );
            }
            else if (body.type === "reject") {
                toast.error(body.user + " refuse the Challenge");
                setCancelChallenge(true);
            }
            else if (body.type === "removeFriend") {
                addSizeOfNotification();
                toast.info(body.message || "Some Error happend!");
                setFriendStatus(body.user, "NOT");
            }
            else if (body.type === "addFriend") {
                addSizeOfNotification();
                toast.info(body.message || "Some Error happend!");
                setFriendStatus(body.user, "Friends");
            }
            else if (body.type === "unblock") {
                addSizeOfNotification();
                toast.info(body.message || "Some Error happend!");
                setFriendStatus(body.user, "Friends");
            }
            else if (body.type === "rejectFriend") {
                addSizeOfNotification();
                toast.info(body.message || "Some Error happend!");
                setFriendStatus(body.user, "NOT");
            } else if (body.type === "unblock") {
                addSizeOfNotification();
                toast.info(body.message || "You have unblocked some user.");
                return;
            } else if (body.type === "message") {
                addSizeOfNotification();
                toast.info(body.message || "You have new message !");
                return;

            } else if (body.type === "Block") {
                addSizeOfNotification();
                toast.info(body.message || "Some Error happend!");
            }
            if (body.status === "RETRY") {
                toast.warning("Move rejected, please retry");
                return;
            }
            else if (body.status === "band") {
                toast.error(body.message || "You have been banned!");
                setAuthenticated(false);
                nav('/login');
                return;
            } else if (body.status === "Accept") {
                toast.success(body.message || "Your request has been sent.");
            }
            else if (body.state === "Error") {
                toast.error(body.message || "Error, pls waite and try again !");
                return;
            }
            if (body.status === "Not acceptable") {
                toast.error(body.message || "Invalid move");
                return;
            }
            if (body.status === "Error") {
                toast.error(body.message || "Something went wrong");
                return;
            }
            if (body.type === "friendRequest") {
                addSizeOfNotification();
                setFriendStatus(body.user, "pending");
                toast.info(body.user + " send you a friends Request", {
                    action: {
                        label: "Accept",
                        onClick: async () => {
                            try {
                                await api.post("/v1/friends/action",
                                    { username: body.user, action: "accept" });
                                toast.success("You are now friends with " + body.user);

                                setFriendStatus(body.user, "Friends");
                            } catch {
                                toast.error("Could not accept request");
                            }
                        }

                    },
                    cancel: {
                        label: "Refuse",
                        onClick: async () => {
                            try {
                                await api.post("/v1/friends/action",
                                    { username: body.user, action: "reject" });

                                setFriendStatus(body.user, "NOT");
                            } catch {
                                toast.error("Could not accept request");
                            }
                        },
                        onAutoClose: async () => {
                            try {
                                await api.post("/v1/friends/action",
                                    { username: body.user, action: "reject" });
                            } catch {
                                toast.error("Could not accept request");
                            }
                        }
                    }
                })
            } else if (body.type === "challengeRejected") {
                addSizeOfNotification();
                toast.error("The game is rejected !, One of players is already in game");
            }
        });

        return () => { sub.unsubscribe(); }

    }, [connect, session])

    return <></>
}
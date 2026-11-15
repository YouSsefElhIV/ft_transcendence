import { create } from "zustand";



export const useUserStore = create(() => ({

    username: "",
    image: "",
    rapidElo: 0,
    blitzElo: 0,
    bulletElo: 0,
    totalFriends: 0,
    totalGames: 0,
    subscribe: "", // with matchmaking he subscribe to
    playedGames: [],
    online: 1,

}))

export function setUserStore(value) {
    useUserStore.setState(value);
}

export function setSubscribe(value) {
    if (value !== "bullet" && value !== "rapid" && value !== "blitz")
        value = "";
    useUserStore.setState({subscribe: value});
}


export function addPlayedGames(value) {
    useUserStore.setState((state) => ({
        playedGames: [...(state.playedGames ?? []), value],
    }))
}

export function setOnlineUsers(value) {
    useUserStore.setState({online: value});
}

export function setUsername(value) {
    useUserStore.setState({username: value});
}

export function setImage(value) {
    useUserStore.setState({image: value});
}
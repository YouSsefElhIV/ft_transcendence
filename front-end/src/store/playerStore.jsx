import { create } from "zustand";
import { persist } from "zustand/middleware";


export const usePlayer = create((set) => ({
    whitePlayer: {
        username: "",
        image: "",
        elo: 0,
        isYou: false
        // I think it good idea to add is online here to trace players status in finish
    },

    blackPlayer: {
        username: "",
        image: "",
        elo: 0,
        isYou: false
    },
    username: "",
    message: "",
    isBanned: false,
    // setPlayer: (player) => set(player),
    color: 'w'
}))

export function setWhitePlayer(player) {
    usePlayer.setState({ whitePlayer: player});
}

export function setBlackPlayer(player) {
    usePlayer.setState({ blackPlayer: player});
}

export function setUserName(username) {
    usePlayer.setState({ username: username});
}

export function setPlayerMessage(msg) {
    usePlayer.setState({message: msg});
}

export function setIsBanned(value) {
    usePlayer.setState({isBanned: value});
}
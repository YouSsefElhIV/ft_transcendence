import { create } from "zustand";
import { persist } from "zustand/middleware";


export const usePlayer = create((set) => ({
    whitePlayer: {
        username: "",
        image: "",
        elo: 0,
        isYou: false,
        // I think it good idea to add is online here to trace players status in finish
        rapidElo: 0,
        blitzElo: 0,
        bulletElo: 0,
        win: "",
        draw: "",
        los: ""
    },

    blackPlayer: {
        username: "",
        image: "",
        elo: 0,
        isYou: false,
        rapidElo: 0,
        blitzElo: 0,
        bulletElo: 0,
        win: "",
        draw: "",
        los: ""
    },
    username: "",
    message: "",
    isBanned: false,
    // notification: [], // ["message", "time"]
    // setPlayer: (player) => set(player),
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

export function setBlackElo(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, elo: Number(value)}
    }));
}

export function setWhiteElo(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, elo: Number(value)}
    }));
}

export function setWhiteBlitz(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, blitzElo: Number(value)}
    }))
}

export function setWhiteBullet(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, bulletElo: Number(value)}
    }))
}

export function setWhiteRapid(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, rapidElo: Number(value)}
    }))
}




export function setBlackBlitz(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, blitzElo: Number(value)}
    }))
}

export function setBlackBullet(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, bulletElo: Number(value)}
    }))
}

export function setBlackRapid(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, rapidElo: Number(value)}
    }))
}


export function setWhiteWin(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, win: Number(value)}
    }))
}

export function setWhiteDraw(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, draw: Number(value)}
    }))
}

export function setWhiteLose(value) {
    usePlayer.setState((state) => ({
        whitePlayer: {...state.whitePlayer, lose: Number(value)}
    }))
}




export function setBlackWin(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, win: Number(value)}
    }))
}

export function setBlackDraw(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, draw: Number(value)}
    }))
}

export function setBlackLose(value) {
    usePlayer.setState((state) => ({
        blackPlayer: {...state.blackPlayer, lose: Number(value)}
    }))
}


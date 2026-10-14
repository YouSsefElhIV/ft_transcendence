import { use } from "react";
import { create } from "zustand";

export const useBoardStore = create((set) => ({
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    from: "",
    to: "",
    whiteCapture: [],
    blackCapture: [],
    san: "",
    moves: [],
    go: -1,
    blackTime: 600000,
    whiteTime: 600000,
    turn: "w",
    // -------- for style --------
    isGhost: false,
    isPremove: false,
    premoves: []
}))

export function setBoard(newBoard) {
    useBoardStore.setState(newBoard);
}
export function addMove(move) {
    useBoardStore.setState((state) => ({
        moves: [...(state.moves ?? []), move],
    }));
}
export function resetBoard() {
    useBoardStore.setState({
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        from: "",
        to: "",
        whiteCapture: [],
        blackCapture: [],
        san: "",
        blackTime: 600000,
        whiteTime: 600000,
        turn: "w",
        isGhost: false,
        // moves: [],
        go: -1,
    })
}

export function setTime(player, time) {
    if (player === "black")
        useBoardStore.setState({blackTime : time});
    else
        useBoardStore.setState({whiteTime : time});
}

export function setGhost(value) {
    useBoardStore.setState({ isGhost: value});
}

export function addWhiteCapture(value) {
    useBoardStore.setState((state) => ({
        whiteCapture: [...(state.whiteCapture ?? []), value]
    }))
}

export function addBlackCapture(value) {
    useBoardStore.setState((state) => ({
        blackCapture: [...(state.blackCapture ?? []), value]
    }))
}



export function addPremove(value) {
    if (value)
        useBoardStore.setState((state) => ({
            premoves: [...(state.premoves ?? []), value]
        }))
    else 
        useBoardStore.setState(() => ({
            premoves: null,
        }))
}
export function setPremove(value) {
    useBoardStore.setState({isPremove: value});
}

export function removeFirstPremove() {
    useBoardStore.setState((state) => ({
        premoves: state.premoves.slice(1)
    }))
}

export function getFirstPremove() {
    return useBoardStore.getState((state) => state.premoves);
}

export function setGo(value) {
    return useBoardStore.setState({go: value});
}
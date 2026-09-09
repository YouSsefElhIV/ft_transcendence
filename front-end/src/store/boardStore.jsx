import { create } from "zustand";

export const useBoardStore = create((set) => ({
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    from: "",
    to: "",
    whiteCapture: [],
    blackCapture: [],
    san: "",
    moves: [],
    blackTime: 600000,
    whiteTime: 600000,
    turn: "w",
    // -------- for style --------
    isGhost: false,
    isPremove: false,
    premoveTo: [],
    premoveFrom: [],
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

// export function setPremoveTo(value) {
//     useBoardStore.setState((state) => ({
//         premoveTo: [...(state.premoveTo ?? []), value]
//     }))
// }
// export function setPremoveFrom(value) {
//     useBoardStore.setState((state) => ({
//         premoveFrom: [...(state.premoveFrom ?? []), value]
//     }))
// }

export function setPremoveTo(value) {
    if (value)
        useBoardStore.setState((state) => ({
            premoveTo: [...(state.premoveTo ?? []), value]
        }))
    else
        useBoardStore.setState((state) => ({
        premoveTo: null
    }))
}

export function setPremoveFrom(value) {
    if (value)
        useBoardStore.setState((state) => ({
            premoveFrom: [...(state.premoveFrom ?? []), value]
        }))
    else 
        useBoardStore.setState((state) => ({
            premoveFrom: null,
        }))
}
export function setPremove(value) {
    useBoardStore.setState({isPremove: value});
}
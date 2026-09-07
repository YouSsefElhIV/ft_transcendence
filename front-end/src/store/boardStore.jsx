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
    isGhost: false,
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

// export function setTurn(turn) {
//     useBoardStore.setState({turn: turn});
// }


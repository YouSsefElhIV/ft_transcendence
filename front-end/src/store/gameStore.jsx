import { create} from 'zustand';

export const useGameStore = create((set) => ({
    id: 0,
    gameType: "",
    time: "",
    status: "",
    winner: "",
    spectators: 0,
    player: "",
    message: "",

}))

export function setWinner(winner) {
    useGameStore.setState({winner});
}

export function setSpectators(spectators) {
    useGameStore.setState({spectators});
}

export function setGameStatus(status) {
    useGameStore.setState({status});
}

export function setGame(game) {
    useGameStore.setState(game);
}

export function setGameMessage(msg) {
    useGameStore.setState({message: msg});
}
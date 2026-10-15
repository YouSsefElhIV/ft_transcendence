import { create } from "zustand";


export const useStatusStore = create((state) => ({
    status: "",
    player: "",
    time: "",
    message: "",
}))

export function setStatusStore(status) {
    useStatusStore.setState(status);
}

export function resetStatus() {
    useStatusStore.setState({
        status: "",
        player: "",
        time: "",
        message: "",
    })
}

export function setStatusMessage(msg) {
    useStatusStore.setState({message: msg});
}

export function setStatus(msg) {
    useStatusStore.setState({status: msg});
}
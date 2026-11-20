import { create } from "zustand";
import { isTrue } from "./gameSettingStore";


export const useNotificationStore = create((set) => ({
    type: "",
    user: "",
    message: "",
    time: "",
    isRead: false,
    size: 0,
    cancel: false
}))

export function resetNotification() {
    useNotificationStore.setState({
        type: "",
        user: "",
        message: "",
        time: "",
        isRead: false
    })
}

export function setNotificationType(value) {
    useNotificationStore.setState({ type: value });
}

export function setNotificationMessage(value) {
    useNotificationStore.setState({message: value});
}

export function resetSizeOfNotification() {
    useNotificationStore.setState({size: 0});
}

export function addSizeOfNotification() {
    useNotificationStore.setState((state) => ({
        size: state.size + 1
    }))
}

export function setSizeOfNotification(value) {
    useNotificationStore.setState({size: Number(value)});
}

export function setCancelChallenge(value) {
    useNotificationStore.setState({cancel: isTrue(value)})
}
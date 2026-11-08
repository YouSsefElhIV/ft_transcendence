import { create } from "zustand";


export const useNotificationStore = create((set) => ({
    type: "",
    user: "",
    message: "",
    time: "",
    isRead: false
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
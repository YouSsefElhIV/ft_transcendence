import { create } from "zustand";


export const useNotificationStore = create((set) => ({
    type: "",
    user: "",
    message: "",
}))

export function resetNotification() {
    useNotificationStore.setState({
        type: "",
        user: "",
        message: "",
    })
}

export function setNotificationType(value) {
    useNotificationStore.setState({type: value});
}
import { create } from "zustand";



export const useFriendsStore = create(() => ({

    username: "",
    status: ""
}))

export function setFriendStatus(username, status) {
    useFriendsStore.setState({
        username: username,
        status: status
    })
}

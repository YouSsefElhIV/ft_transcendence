import { create } from "zustand";


export const useSoundStore = create(() => ({
    sound: null,
}))


export function setSound(value) {
    useSoundStore.setState({sound: value});
}
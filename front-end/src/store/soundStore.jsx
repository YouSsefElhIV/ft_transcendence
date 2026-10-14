import { create } from "zustand";


export const useSoundStore = create((state) => ({
    sound: null,
}))


export function setSound(value) {
    useSoundStore.setState({sound: value});
}
import { create } from "zustand";


export const useGameSettingStore = create((state) => ({
    boardPosition: "white",
    premove: true,
    auto_Queen: false,
    sound_effects: true,
    legalMoves: true,
    // board_theme: {
    //     default: true,
    //     white_black: false,
    //     yellow_black: false,
    //     white_green: false
    // },
    theme: 1,
    animation: false,
    dark: "#4B5A78",
    light: "#E8EBF0"
}));


export function setGameSetting(value) {
    useGameSettingStore.setState(value);
}

export function setBoardPosition(value) {
    useGameSettingStore.setState({boardPosition: value});
}

export function setSqureStyle(dark, light) {
    useGameSettingStore.setState({dark: dark, light: light});
}



export const isTrue = (value) => value === 'true' || value === true;
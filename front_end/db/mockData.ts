// 1. Define interfaces for type safety (highly recommended in TS)
export interface PlayerInfo {
    img: string;
    name: string;
    elo: number;
    color: number;
  }
  
  export interface ChatMessage {
    img: string;
    name: string;
    msg: string;
  }

  export  interface GameStatus {
    status: string;
    OldPostion: string;
    NewPostion: string;
    player: string;
  }
  
  // 2. Export as immutable constants
  export const mockUserInfo: PlayerInfo[] = [
    {
      img: "players/black_player.png",
      name: "ZAKARIA",
      elo: 590,
      color: 0
    }
  ];
  
  export const mockMessages: ChatMessage[] = [
    {
      img: "https://img.daisyui.com/images/profile/demo/anakeen@192.webp",
      name: "Ahmed",
      msg: "Hi ZAKARIA"
    }
  ];

  export const  game: GameStatus[] = [
    {
      status : "middel",
      NewPostion: "d4",
      OldPostion: "d2",
      player: "null"
    }
  ];
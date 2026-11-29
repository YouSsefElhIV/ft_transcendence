import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MoveList } from "./moves";
import MovesAction from "./Moves/MovesAction";
import ResignDialog from "./dialog/resignDialog";
import { useMovesHook } from "./hooks/useMoves";

import Input from "./chat/Input";
import useInput from "./hooks/useInput";
import { Eye } from "lucide-react";
import { useGameStore } from "../../store/gameStore";
import { usePlayer } from "../../store/playerStore";
import { useStatusStore } from "../../store/StatusStore";
import SettingsDialog from "./dialog/settingsDialog";
import dayjs from "dayjs"
import relativeTime from 'dayjs/plugin/relativeTime';
import { isTrue } from "../../store/gameSettingStore";
import api from "../AuthComponents/axiosInstance";
import { toast } from "sonner";

dayjs.extend(relativeTime)

export function GetTimeByDayjs({ time }) {
  const [ageGo, setAgeGo] = useState(dayjs(time).fromNow())

  useEffect(() => {
    setAgeGo(dayjs(time).fromNow());
    const inter = setInterval(() => {
      setAgeGo(dayjs(time).fromNow());
    }, 60000);
    return () => clearInterval(inter);
  }, [time])

  return (<>{ageGo}</>);
}

export function GetTimeForChat({ time }) {

  const res = dayjs(time).format("HH:mm")

  return (<>{res}</>)
}


export default function Chat() {

  const [spectMsg, setSpectMsg] = useState([]);
  const [show, setShow] = useState(0);
  const id = useGameStore(state => state.id);
  const { whitePlayer, blackPlayer } = usePlayer();
  const spectators = useGameStore(state => state.spectators);
  const Message = usePlayer(state => state.message);
  const status = useStatusStore(state => state.status);
  const settingRef = useRef(null);
  const GameStatus = useGameStore(state => state.status);
  const gameType = useGameStore(state => state.gameType);
  const [msg, setMsg] = useState([]);
  const resignRef = useRef(null);
  let gameOver = false;
  let spec;

  const [remindToAbort, setRemindToAbort] = useState(30);

  if (spectators >= 1000) {
    spec = spectators / 1000 + "K";
  }
  else
    spec = Number(spectators);

  if (GameStatus === "FINISHED" || GameStatus === "DRAW") {
    gameOver = true;
  }



  const { goFirst, goEnd, goLeft, goRghit } = useMovesHook();

  let showPrivate = false;
  if (!whitePlayer.isYou && !blackPlayer.isYou) {
    showPrivate = true;
  }
  else if (gameOver)
    showPrivate = true;



  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    function handleChange(e) {
      if (e.matches) {
        setShow(0);
      }
    }
    handleChange(media);
    media.addEventListener("change", handleChange);
    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);




  useEffect(() => {
    if (status === "autoAbort" && remindToAbort > 0) {
      const timer = setInterval(() => {
        if (remindToAbort > 0)
          setRemindToAbort(prev => prev - 1);
      }, 1000);
      if (remindToAbort < 0)
        clearInterval(timer);

      return () => { clearInterval(timer) }
    }
  }, [status, gameOver])


  return (
    <div className="flex flex-col border-2 border-gray-700/70 rounded-xl text-white xl:h-full h-full
      bg-black/25 min-h-0 overflow-hidden">

      <div className="w-full flex items-center justify-between gap-2 px-2 py-1.5
        border-b border-gray-700/70 bg-secondary/30 flex-shrink-0">
        <div className="flex flex-1 items-center gap-1">
          <button
            className={`px-3 py-1 text-sm rounded-md transition-colors
              ${show === 0 ? "font-semibold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-text_primary"}`}
            onClick={() => { setShow(0) }}>
            Chat
          </button>
          <button
            className={`px-3 py-1 text-sm rounded-md transition-colors
              ${show === 1 ? "font-semibold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-text_primary"}
              ${showPrivate ? "" : "hidden"}`}
            onClick={() => { setShow(1) }}>
            Spectators
          </button>
          <button
            className={`xl:hidden px-3 py-1 text-sm rounded-md transition-colors
              ${show === 2 ? "font-semibold text-bright_golden bg-bright_golden/10" : "text-text_secondary hover:text-text_primary"}`}
            onClick={() => { setShow(2) }}>
            Moves
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary/40 text-text_secondary">
          <Eye className="size-3.5" />
          <span className="text-xs font-medium tabular-nums">{spectators ? spec : "0"}</span>
        </div>
      </div>

      <div
        className="w-full min-h-0 flex-1 px-3 py-2 flex flex-col gap-2
          overflow-y-scroll scrollbar-thin scrollbar-thumb-golden/50 scrollbar-track-transparent"
      >
        <h5 className="text-xs font-semibold tracking-wide text-text_secondary/80 uppercase">
          {GameStatus !== "PLAYING" ? `This game is ${GameStatus}` : "New game"}
        </h5>

        {status == "autoAbort" && !gameOver && (
          <p className="font-mono text-yellow-400 text-xs animate-pulse">
            Auto abort in {remindToAbort}s
          </p>
        )}

        {Message}
        <div className={show === 0 ? "flex flex-col min-h-0 flex-1" : "hidden"}>
          <PlayersChat
            key={`players-${gameType}-${id}`}
            msg={msg}
            setMsg={setMsg}
            id={id}
            gameType={gameType}
          />
        </div>

        <div className={show === 1 ? "flex flex-col min-h-0 flex-1" : "hidden"}>
          <SpectatorsChat
            key={`spectators-${gameType}-${id}`}
            spectMsg={spectMsg}
            setSpectMsg={setSpectMsg}
            id={id}
            gameType={gameType}
            show={showPrivate}
          />
        </div>



        <div className={show === 2 ? "flex flex-col min-h-0 flex-1" : "hidden"}>
          <div className="flex justify-center items-center gap-3 my-1">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60"></div>
            <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">Moves</p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60"></div>
          </div>
          <MoveList />
        </div>
      </div>

      {show === 0 && (whitePlayer.isYou || blackPlayer.isYou) ? (
        <Input setMsg={setMsg} destination={"/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />
      ) : ("")}

      {show === 1 ? (
        <Input setMsg={setMsg} destination={"/private/topic/" + gameType + "/" + id + "/chat"} source={"/app/game/" + gameType + "/" + id + "/chat"} />
      ) : ("")}

      {show === 2 ? (
        <MovesAction
          resignRef={resignRef}
          goFirst={goFirst}
          goEnd={goEnd}
          goLeft={goLeft}
          goRghit={goRghit}
          settings={settingRef}
        />
      ) : ("")}

      <ResignDialog resignRef={resignRef} key={`Resign-${gameType}-${id}`} ></ResignDialog>
      <SettingsDialog settingRef={settingRef} key={`Settings-${gameType}-${id}`}></SettingsDialog>
    </div>
  )
}


function PlayersChat({ msg, setMsg, id, gameType }) {
  const { message } = useInput(
    `/topic/game/${gameType}/${id}/chat`
  );

  return (
    <GameMessages
      id={id}
      gameType={gameType}
      messages={msg}
      setMessages={setMsg}
      liveMessage={message}
      endpoint={`/v1/game/${gameType}/${id}/chat`}
    />
  );
}

function SpectatorsChat({ spectMsg, setSpectMsg, id, gameType, show}) {

  if (!show)
    return ;

  const { prvMsg } = useInput(
    `/topic/game/${gameType}/${id}/chat`
  );

  return (
    <GameMessages
      id={id}
      gameType={gameType}
      messages={spectMsg}
      setMessages={setSpectMsg}
      liveMessage={prvMsg}
      endpoint={`/v1/game/${gameType}/${id}/spectator/chat`}
      spectatorOnly
    />
  );
}

function GameMessages({
  id,
  gameType,
  messages,
  setMessages,
  liveMessage,
  endpoint,
  spectatorOnly = false
}) {
  const [isLast, setIsLast] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetchingOlder, setIsFetchingOlder] = useState(false);

  const chatRef = useRef(null);
  const nextPage = useRef(1);
  const loadingOlder = useRef(false);
  const preserveScroll = useRef(false);
  const previousScrollHeight = useRef(0);
  const previousScrollTop = useRef(0);

  const shouldScrollBottom = useRef(false);

  const getMessageKey = (message) => {
    if (message.id != null)
      return `id-${message.id}`;

    return `${message.time}-${message.username}-${message.message}`;
  };

  const removeDuplicates = (list) => {
    const seen = new Set();

    return list.filter((message) => {
      if (!message)
        return false;

      const key = getMessageKey(message);

      if (seen.has(key))
        return false;

      seen.add(key);
      return true;
    });
  };

  useEffect(() => {
    if (!gameType || !id)
      return;
    let cancelled = false;

    const fetchInitialMessages = async () => {
      setInitialLoading(true);
      setIsLast(false);
      nextPage.current = 1;
      shouldScrollBottom.current = true;

      try {
        const res = await api.get(`${endpoint}?page=0`);

        if (cancelled)
          return;

        if (res.status === 204) {
          setMessages([]);
          setIsLast(true);
          return;
        }

        let fetchedMessages = [...(res.data?.message ?? [])];

        if (spectatorOnly) {
          fetchedMessages = fetchedMessages.filter(
            message => message?.type === "spectators"
          );
        }

        fetchedMessages.reverse();

        setMessages(removeDuplicates(fetchedMessages));
        setIsLast(isTrue(res.data?.isLast));
      }
      catch (error) {
        if (!cancelled)
          toast.error(error.message);
      }
      finally {
        if (!cancelled)
          setInitialLoading(false);
      }
    };

    fetchInitialMessages();

    return () => {
      cancelled = true;
    };
  }, [id, gameType, endpoint]);

  const loadOlderMessages = async () => {
    if (
      initialLoading ||
      isFetchingOlder ||
      loadingOlder.current ||
      isLast
    ) {
      return;
    }

    loadingOlder.current = true;
    setIsFetchingOlder(true);

    try {
      const page = nextPage.current;

      const res = await api.get(`${endpoint}?page=${page}`);

      if (res.status === 204) {
        setIsLast(true);
        return;
      }

      let olderMessages = [...(res.data?.message ?? [])];

      if (spectatorOnly) {
        olderMessages = olderMessages.filter(
          message => message?.type === "spectators"
        );
      }

      olderMessages.reverse();

      const container = chatRef.current;

      if (container) {
        previousScrollHeight.current = container.scrollHeight;
        previousScrollTop.current = container.scrollTop;
        preserveScroll.current = true;
      }

      setMessages(previous => {
        return removeDuplicates([
          ...olderMessages,
          ...previous
        ]);
      });

      setIsLast(isTrue(res.data?.isLast));

      nextPage.current = page + 1;
    }
    catch (error) {
    }
    finally {
      loadingOlder.current = false;
      setIsFetchingOlder(false);
    }
  };

  useEffect(() => {
    if (
      !liveMessage ||
      typeof liveMessage.message !== "string"
    ) {
      return;
    }

    if (
      spectatorOnly &&
      liveMessage.type !== "spectators"
    ) {
      return;
    }

    const container = chatRef.current;

    const wasNearBottom = !container ||
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight < 80;

    shouldScrollBottom.current = wasNearBottom;

    setMessages(previous => {
      const key = getMessageKey(liveMessage);

      const alreadyExists = previous.some(
        message => getMessageKey(message) === key
      );

      if (alreadyExists)
        return previous;

      return [...previous, liveMessage];
    });
  }, [liveMessage, spectatorOnly]);

  useLayoutEffect(() => {
    const container = chatRef.current;

    if (!container || initialLoading)
      return;

    if (preserveScroll.current) {
      const heightDifference =
        container.scrollHeight - previousScrollHeight.current;

      container.scrollTop =
        previousScrollTop.current + heightDifference;

      preserveScroll.current = false;
      return;
    }

    if (shouldScrollBottom.current) {
      container.scrollTop = container.scrollHeight;
      shouldScrollBottom.current = false;
    }
  }, [messages, initialLoading]);

  const handleScroll = (e) => {
    const container = e.currentTarget;

    if (
      initialLoading ||
      isFetchingOlder ||
      loadingOlder.current ||
      isLast
    ) {
      return;
    }

    if (
      container.scrollHeight <= container.clientHeight + 20
    ) {
      return;
    }

    if (container.scrollTop < 100) {
      loadOlderMessages();
    }
  };

  return (
    <>
      <div className="flex justify-center items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-bright_golden/60" />

        <p className="text-[11px] font-semibold tracking-widest text-bright_golden/80 uppercase">
          {spectatorOnly ? "Spectators" : "Chat"}
        </p>

        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-bright_golden/60" />
      </div>

      <div
        ref={chatRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto flex flex-col p-2 scrollbar-none"
      >
        {!isLast && !initialLoading && (
          <button
            disabled={isFetchingOlder}
            onClick={loadOlderMessages}
            className="w-full p-2 text-xs text-amber-400 hover:text-amber-300 disabled:opacity-50"
          >
            {isFetchingOlder
              ? "Loading older messages..."
              : "Load older messages"}
          </button>
        )}

        {initialLoading ? (
          <div className="flex items-center justify-center flex-1">
            <p className="font-bold text-amber-500 animate-pulse">
              Loading messages...
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-gray-400">
              No messages.
            </p>
          </div>
        ) : (
          messages.map((value, index) => {
            if (!value)
              return null;

            return (
              <div
                key={getMessageKey(value) || index}
                className="flex gap-2 items-start text-sm leading-relaxed py-0.5"
              >
                <p className="font-semibold shrink-0 text-bright_golden/90">
                  {value.username}:
                </p>

                <p className="break-words whitespace-pre-wrap flex-auto text-text_primary break-all">
                  {value.message}
                </p>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

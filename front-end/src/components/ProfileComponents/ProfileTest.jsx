import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Search,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/*
 * Install chart/icon dependencies:
 * npm install recharts lucide-react
 *
 * Replace the sample objects below with data from your Spring Boot API.
 * The avatar is intentionally not a stock image. Pass the player's actual
 * profile image in `player.image`; initials are shown when no image exists.
 */

const samplePlayer = {
  username: "YoussefElhIV",
  bio: "Chess player",
  joined: "21-10-2025",
  online: true,
  self: true,
  image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10",
};

const sampleGames = [
  { id: 1, opponent: "Yel-haya", result: "Won", mode: "Rapid", date: "22-10-2026", rating: 1712 },
  { id: 2, opponent: "amine", result: "Won", mode: "Rapid", date: "22-10-2026", rating: 1638 },
  { id: 3, opponent: "Guest_5510", result: "Draw", mode: "Rapid", date: "21-10-2026", rating: 1580 },
  { id: 4, opponent: "youssef", result: "Lost", mode: "Rapid", date: "20-10-2026", rating: 1601 },
  { id: 5, opponent: "TactiLazer", result: "Won", mode: "Blitz", date: "19-10-2026", rating: 1750 },
  { id: 6, opponent: "Guest_1220", result: "Draw", mode: "Blitz", date: "18-10-2026", rating: 1498 },
  { id: 7, opponent: "KnightFox", result: "Won", mode: "Bullet", date: "17-10-2026", rating: 1492 },
  { id: 8, opponent: "QueenSlayer", result: "Lost", mode: "Rapid", date: "16-10-2026", rating: 1654 },
  { id: 9, opponent: "rookie_22", result: "Won", mode: "Blitz", date: "15-10-2026", rating: 1588 },
];

const sampleFriends = [
  { username: "Yel-haya", rating: 1712, status: "Online", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" },
  { username: "Guest_1220", rating: 800, status: "Offline", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" },
  { username: "TactiLazer", rating: 250, status: "Playing", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" },
  { username: "youssef", rating: 2130, status: "Offline", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVdVHUBlix6kNBk5t9I2kylD6OM8Y8obHeySv9mSA03hxUsCpf6fYF38W&s=10" },
];

const sampleRatings = [
  { mode: "RAPID", rating: 1800, change: 12, color: "#20c55a" },
  { mode: "BLITZ", rating: 1000, change: 0, color: "#a5e900" },
  { mode: "BULLET", rating: 400, change: -4, color: "#d6bd00" },
];

const sampleHistory = [
  { game: "1", rating: 1640 },
  { game: "2", rating: 1655 },
  { game: "3", rating: 1648 },
  { game: "4", rating: 1670 },
  { game: "5", rating: 1662 },
  { game: "6", rating: 1682 },
  { game: "7", rating: 1671 },
  { game: "8", rating: 1694 },
  { game: "9", rating: 1680 },
  { game: "10", rating: 1800 },
];

const tabs = ["Overview", "Game History", "Stats", "Friends"];
const panel = "rounded-[4px] border border-[#2b294f] bg-[#191833]";
const muted = "text-[#777690]";
const gold = "#c5b500";

function Avatar({ username, image, size = "h-8 w-8" }) {
  const initials = (username || "?").slice(0, 2).toUpperCase();
  return image ? (
    <img src={image} alt={`${username} profile`} className={`${size} shrink-0 rounded-full border border-[#37345b] object-cover`} />
  ) : (
    <div className={`${size} grid shrink-0 place-items-center rounded-full border border-[#37345b] bg-[#25214d] text-[10px] font-semibold text-[#d2c94b]`} aria-label={`${username} profile`}>
      {initials}
    </div>
  );
}

function PanelHeading({ icon: Icon, children, action, onAction }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-[#dedde9]">
        <Icon size={13} strokeWidth={1.8} /> {children}
      </h2>
      {action && (
        <button type="button" onClick={onAction} className="text-[9px] text-[#c5b500] hover:text-[#e1d64b]">
          {action} <span aria-hidden="true">↗</span>
        </button>
      )}
    </div>
  );
}

function ResultText({ result }) {
  const color = result === "Won" ? "text-[#b4e77b]" : result === "Draw" ? "text-[#d0c76b]" : "text-[#f16c75]";
  return <span className={`text-[10px] ${color}`}>{result.toUpperCase()}</span>;
}

function MiniGameTable({ games }) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-[minmax(0,1.55fr)_0.65fr_0.65fr_0.9fr] gap-2 border-b border-[#2b294f] px-1 pb-2 text-[8px] text-[#777690]">
        <span>Opponent</span><span>Result</span><span>Type</span><span>Date</span>
      </div>
      <div>
        {games.map((game) => (
          <div key={game.id} className="grid grid-cols-[minmax(0,1.55fr)_0.65fr_0.65fr_0.9fr] items-center gap-2 border-b border-[#252344] px-1 py-2 last:border-0">
            <div className="flex min-w-0 items-center gap-1.5">
              <Avatar username={game.opponent} size="h-[18px] w-[18px]" />
              <span className="truncate text-[9px] text-[#d0cfdd]">{game.opponent}</span>
            </div>
            <ResultText result={game.result} />
            <span className="text-[9px] text-[#aaa9bf]">{game.mode}</span>
            <span className="whitespace-nowrap text-[8px] text-[#aaa9bf]">{game.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FriendRows({ friends, compact = false }) {
  return (
    <div>
      {friends.map((friend, index) => (
        <button
          type="button"
          key={friend.username}
          className="grid w-full grid-cols-[minmax(0,1fr)_auto_14px] items-center gap-2 border-b border-[#252344] px-0.5 py-2 text-left last:border-0 hover:bg-[#211f42]"
          onClick={() => { /* Connect to navigate(`/players/${friend.username}`). */ }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="relative">
              <Avatar username={friend.username} image={friend.image} size="h-[18px] w-[18px]" />
              <span className={`absolute -bottom-px -right-px h-[5px] w-[5px] rounded-full border border-[#191833] ${friend.status === "Online" ? "bg-[#25cf5a]" : friend.status === "Playing" ? "bg-[#c5b500]" : "bg-[#67667c]"}`} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[9px] text-[#d1d0dd]">{friend.username}</span>
              {!compact && <span className="block text-[8px] text-[#7fce77]">{friend.status}</span>}
            </span>
          </span>
          <span className="text-[9px] text-[#aaa9bf]">{friend.rating}</span>
          <ChevronRight size={11} className="text-[#777690]" />
        </button>
      ))}
    </div>
  );
}

function RatingsRows({ ratings }) {
  return (
    <div>
      {ratings.map((rating) => (
        <div key={rating.mode} className="grid grid-cols-[18px_1fr_auto_auto] items-center gap-2 border-b border-[#252344] py-3 last:border-0">
          <Swords size={14} style={{ color: rating.color }} />
          <span className="text-[9px] font-medium text-[#d1d0dd]">{rating.mode}</span>
          <span className="text-[9px] text-[#aaa9bf]">{rating.rating}</span>
          <span className={`flex items-center text-[9px] ${rating.change > 0 ? "text-[#24c85a]" : rating.change < 0 ? "text-[#f16c75]" : "text-[#777690]"}`}>
            {rating.change > 0 ? <ArrowUpRight size={11} /> : rating.change < 0 ? <ArrowDownRight size={11} /> : "–"}
            {rating.change !== 0 ? Math.abs(rating.change) : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

function Overview({ games, friends, ratings, onTab, stats }) {
  const chartTooltip = {
    contentStyle: { background: "#171630", border: "1px solid #302e55", borderRadius: 3, color: "#d7d5e5", fontSize: 10 },
    labelStyle: { color: "#aaa9bf" },
  };
  return (
    <div className="space-y-5">
      <section className={`${panel} min-h-[170px] p-3 sm:p-4`}>
        <PanelHeading icon={BarChart3} action="View all" onAction={() => onTab("Stats")}>Stats</PanelHeading>
        <div className="grid min-h-[125px] grid-cols-1 gap-3 sm:grid-cols-[150px_110px_minmax(0,1fr)]">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            <div className="flex items-center justify-between rounded-[3px] border border-[#2b294f] bg-[#171630] px-2 py-2">
              <span className="text-[10px] text-[#e0deeb]">{stats.totalGames}</span><span className="text-[8px] text-[#777690]">Games played</span>
            </div>
            <div className="flex items-center justify-between rounded-[3px] border border-[#2b294f] bg-[#171630] px-2 py-2">
              <span className="text-[10px] text-[#e0deeb]">{stats.longestStreak}</span><span className="text-[8px] text-[#777690]">Longest streak</span>
            </div>
            <div className="flex items-center justify-between rounded-[3px] border border-[#2b294f] bg-[#171630] px-2 py-2">
              <span className="text-[10px] text-[#e0deeb]">{stats.playingTime}</span><span className="text-[8px] text-[#777690]">Time played</span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:content-start">
            {[
              [stats.winRate, "Win rate"],
              [stats.drawRate, "Draw rate"],
              [stats.lossRate, "Loss rate"],
            ].map(([value, label]) => (
              <div key={label} className="flex items-center gap-2 rounded-[3px] border border-[#2b294f] bg-[#171630] px-2 py-2">
                <span className="w-7 text-[9px] text-[#e0deeb]">{value}%</span><span className="text-[8px] text-[#777690]">{label}</span>
              </div>
            ))}
          </div>
          <div className="min-h-[125px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sampleHistory} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <defs><linearGradient id="overviewRatingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={gold} stopOpacity={0.22} /><stop offset="100%" stopColor={gold} stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#777690" strokeOpacity={0.16} vertical={false} />
                <XAxis dataKey="game" tick={{ fill: "#777690", fontSize: 8 }} axisLine={false} tickLine={false} tickMargin={5} />
                <YAxis hide domain={[1600, 1820]} />
                <Tooltip {...chartTooltip} formatter={(value) => [value, "Rating"]} labelFormatter={(label) => `Game ${label}`} />
                <Area type="monotone" dataKey="rating" stroke={gold} strokeWidth={1.5} fill="url(#overviewRatingFill)" dot={false} activeDot={{ r: 3, fill: gold, stroke: "#171630" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.8fr_0.8fr_0.8fr]">
        <section className={`${panel} min-w-0 p-3 sm:p-4`}>
          <PanelHeading icon={Swords} action="View all" onAction={() => onTab("Game History")}>Recent Games</PanelHeading>
          <MiniGameTable games={games.slice(0, 4)} />
        </section>
        <section className={`${panel} min-w-0 p-3 sm:p-4`}>
          <PanelHeading icon={Users} action="View all" onAction={() => onTab("Friends")}>Friends</PanelHeading>
          <FriendRows friends={friends} compact />
        </section>
        <section className={`${panel} min-w-0 p-3 sm:p-4`}>
          <PanelHeading icon={Trophy} action="View all" onAction={() => onTab("Stats")}>Elo Rating</PanelHeading>
          <RatingsRows ratings={ratings} />
        </section>
      </div>
    </div>
  );
}

function GameHistory({ games }) {
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("All");
  const [result, setResult] = useState("All");
  const [page, setPage] = useState(0);
  const pageSize = 7;
  const filtered = useMemo(() => games.filter((game) =>
    game.opponent.toLowerCase().includes(search.toLowerCase()) &&
    (mode === "All" || game.mode === mode) &&
    (result === "All" || game.result === result)
  ), [games, search, mode, result]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const update = (fn, value) => { fn(value); setPage(0); };

  return (
    <section className={`${panel} p-3 sm:p-4`}>
      <PanelHeading icon={Swords}>Game History</PanelHeading>
      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px_140px]">
        <label className="flex items-center gap-2 border border-[#2b294f] bg-[#171630] px-2.5">
          <Search size={13} className="text-[#777690]" />
          <input value={search} onChange={(e) => update(setSearch, e.target.value)} placeholder="Search opponent" className="w-full bg-transparent py-2 text-[10px] text-[#dedde9] outline-none placeholder:text-[#777690]" />
        </label>
        <select value={mode} onChange={(e) => update(setMode, e.target.value)} className="border border-[#2b294f] bg-[#171630] px-2.5 py-2 text-[10px] text-[#d0cfdd] outline-none">
          {["All", "Rapid", "Blitz", "Bullet"].map((v) => <option key={v}>{v}</option>)}
        </select>
        <select value={result} onChange={(e) => update(setResult, e.target.value)} className="border border-[#2b294f] bg-[#171630] px-2.5 py-2 text-[10px] text-[#d0cfdd] outline-none">
          {["All", "Won", "Draw", "Lost"].map((v) => <option key={v}>{v}</option>)}
        </select>
      </div>
      <MiniGameTable games={shown} />
      {!shown.length && <p className="py-8 text-center text-[10px] text-[#777690]">No games found.</p>}
      <div className="mt-3 flex items-center justify-between border-t border-[#2b294f] pt-3">
        <span className="text-[9px] text-[#777690]">{filtered.length} games · Page {page + 1} of {pages}</span>
        <div className="flex gap-1">
          <button type="button" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))} className="border border-[#2b294f] p-1.5 text-[#aaa9bf] hover:bg-[#211f42] disabled:opacity-30" aria-label="Previous page"><ChevronLeft size={13} /></button>
          <button type="button" disabled={page + 1 >= pages} onClick={() => setPage((p) => Math.min(pages - 1, p + 1))} className="border border-[#2b294f] p-1.5 text-[#aaa9bf] hover:bg-[#211f42] disabled:opacity-30" aria-label="Next page"><ChevronRight size={13} /></button>
        </div>
      </div>
    </section>
  );
}

function StatsPage({ stats, ratings }) {
  const results = [
    { name: "Won", value: stats.wins, color: "#25c65a" },
    { name: "Draw", value: stats.draws, color: "#c5b500" },
    { name: "Lost", value: stats.losses, color: "#d84d5b" },
  ];
  const modes = [
    { mode: "Rapid", rating: ratings.find((r) => r.mode === "RAPID")?.rating || 0 },
    { mode: "Blitz", rating: ratings.find((r) => r.mode === "BLITZ")?.rating || 0 },
    { mode: "Bullet", rating: ratings.find((r) => r.mode === "BULLET")?.rating || 0 },
  ];
  const tooltip = { contentStyle: { background: "#171630", border: "1px solid #302e55", borderRadius: 3, color: "#d7d5e5", fontSize: 10 } };
  return (
    <div className="space-y-5">
      <section className={`${panel} p-3 sm:p-4`}>
        <PanelHeading icon={Activity}>Rating Progression</PanelHeading>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sampleHistory} margin={{ top: 10, right: 12, left: -15, bottom: 0 }}>
              <defs><linearGradient id="statsRatingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={gold} stopOpacity={0.24} /><stop offset="100%" stopColor={gold} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#777690" strokeOpacity={0.16} vertical={false} />
              <XAxis dataKey="game" tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis domain={[1600, 1820]} tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltip} formatter={(value) => [value, "Rating"]} labelFormatter={(label) => `Game ${label}`} />
              <Area type="monotone" dataKey="rating" stroke={gold} strokeWidth={2} fill="url(#statsRatingFill)" dot={false} activeDot={{ r: 4, fill: gold, stroke: "#171630" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className={`${panel} p-3 sm:p-4`}>
          <PanelHeading icon={BarChart3}>Game Results</PanelHeading>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(100px,1fr)] items-center gap-2">
            <div className="h-[190px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={results} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3} stroke="none">
                    {results.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip {...tooltip} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {results.map((entry) => <div key={entry.name} className="flex items-center justify-between gap-2 text-[10px]"><span className="flex items-center gap-1.5 text-[#aaa9bf]"><span className="h-2 w-2" style={{ background: entry.color }} />{entry.name}</span><span className="text-[#dedde9]">{entry.value}</span></div>)}
            </div>
          </div>
        </section>
        <section className={`${panel} p-3 sm:p-4`}>
          <PanelHeading icon={Trophy}>Elo Rating</PanelHeading>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modes} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#777690" strokeOpacity={0.16} vertical={false} />
                <XAxis dataKey="mode" tick={{ fill: "#aaa9bf", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#777690", fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltip} />
                <Bar dataKey="rating" name="Rating" fill={gold} maxBarSize={36} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}

function FriendsPage({ friends }) {
  const [query, setQuery] = useState("");
  const visible = friends.filter((friend) => friend.username.toLowerCase().includes(query.toLowerCase()));
  return (
    <section className={`${panel} p-3 sm:p-4`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <PanelHeading icon={Users}>Friends</PanelHeading>
        <label className="mb-3 flex min-w-[190px] items-center gap-2 border border-[#2b294f] bg-[#171630] px-2.5">
          <Search size={12} className="text-[#777690]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search friends" className="w-full bg-transparent py-2 text-[10px] text-[#dedde9] outline-none placeholder:text-[#777690]" />
        </label>
      </div>
      <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
        {visible.map((friend) => (
          <div key={friend.username} className="flex items-center gap-2 border-b border-[#252344] py-3">
            <span className="relative"><Avatar username={friend.username} image={friend.image} size="h-8 w-8" /><span className={`absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[#191833] ${friend.status === "Online" ? "bg-[#25cf5a]" : friend.status === "Playing" ? "bg-[#c5b500]" : "bg-[#67667c]"}`} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-[10px] text-[#d1d0dd]">{friend.username}</p><p className={`mt-0.5 text-[9px] ${friend.status === "Offline" ? "text-[#777690]" : friend.status === "Playing" ? "text-[#c5b500]" : "text-[#7fce77]"}`}>{friend.status}</p></div>
            <span className="text-[10px] text-[#aaa9bf]">{friend.rating}</span>
            <button type="button" aria-label={`Open ${friend.username}'s profile`} className="p-1 text-[#777690] hover:text-[#d0cfdd]"><ArrowRight size={12} /></button>
          </div>
        ))}
      </div>
      {!visible.length && <p className="py-8 text-center text-[10px] text-[#777690]">No friends found.</p>}
    </section>
  );
}

export default function PlayerProfilePage({
  player = samplePlayer,
  games = sampleGames,
  friends = sampleFriends,
  ratings = sampleRatings,
  stats = { totalGames: 201, longestStreak: 3, playingTime: "86h", winRate: 38, drawRate: 34, lossRate: 28, wins: 76, draws: 68, losses: 57 },
}) {
  const [activeTab, setActiveTab] = useState("Overview");
  return (
    <div className="w-[80%] text-[#d5d4e2] min-h-screen">
      <main className="mx-auto w-full max-w-[1440px] px-3 pb-5 pt-3 sm:px-5 lg:px-8">
        <section className={`${panel} mb-4 flex min-h-[112px] items-center gap-3 p-3 sm:gap-4 sm:px-5 bg-[url('/src/assets/images/test1.png')] bg-cover bg-center`}>
          <Avatar username={player.username} image={player.image} size="h-[64px] w-[64px] sm:h-[76px] sm:w-[76px]" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[13px] font-semibold text-[#e4e2ef]">{player.username}</h1>
            <p className="mt-1 line-clamp-2 max-w-[430px] text-[9px] leading-4 text-[#85849e]">{player.bio}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[8px] text-[#777690]">
              <span className="inline-flex items-center gap-1"><CalendarDays size={9} /> Joined {player.joined}</span>
              <span className="inline-flex items-center gap-1"><span className={`h-1.5 w-1.5 rounded-full ${player.online ? "bg-[#25c65a]" : "bg-[#67667c]"}`} />{player.online ? "Online" : "Offline"}</span>
            </div>
          </div>
          {player.self && <button type="button" className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-[#2d2b50] bg-[#15142d] px-3 py-2 text-[9px] text-[#b9b8cc] hover:border-[#c5b500] hover:text-[#d4cb4c"><Pencil size={10} /> Edit profile</button>}
        </section>

        <nav aria-label="Player profile tabs" className="mb-3 flex h-[28px] items-stretch gap-1 border-b border-[#2b294f] bg-red-900">
          {tabs.map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)} aria-current={activeTab === tab ? "page" : undefined} className={`relative min-w-[66px] px-3 text-[9px] transition-colors sm:min-w-[78px] ${activeTab === tab ? "font-semibold text-[#d2c500]" : "text-[#777690] hover:text-[#c9c7d8]"}`}>
              {tab}
              {activeTab === tab && <span className="absolute inset-x-3 bottom-0 h-[2px] bg-[#c5b500]" />}
            </button>
          ))}
        </nav>

        {activeTab === "Overview" && <Overview games={games} friends={friends} ratings={ratings} stats={stats} onTab={setActiveTab} />}
        {activeTab === "Game History" && <GameHistory games={games} />}
        {activeTab === "Stats" && <StatsPage stats={stats} ratings={ratings} />}
        {activeTab === "Friends" && <FriendsPage friends={friends} />}
      </main>
    </div>
  );
}
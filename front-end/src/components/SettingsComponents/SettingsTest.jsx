import { useState } from "react";
import {
  Gamepad2,
  KeyRound,
  ShieldCheck,
  UserRound,
  ImagePlus,
  Eye,
  EyeOff,
  Check,
} from "lucide-react";

/*
 * Settings page UI only.
 * - Does not render TopBar, Footer, or the profile dropdown.
 * - Designed to sit inside your existing <Outlet /> layout.
 * - Replace the sample values and connect the forms/toggles to your API.
 *
 * Dependency:
 *   npm install lucide-react
 */

const tabs = [
  { id: "profile", label: "Profile Settings", icon: UserRound },
  { id: "general", label: "General Settings", icon: ShieldCheck },
  { id: "game", label: "Game Settings", icon: Gamepad2 },
];

const panel =
  "rounded-md border border-[#29294f] bg-[#161735]/90";
const field =
  "mt-1.5 w-full rounded-sm border border-[#2b2b50] bg-[#171735] px-3 py-2.5 text-xs text-[#F5F5F5] outline-none placeholder:text-[#777b9b] focus:border-[#997E25]";
const label = "text-xs font-medium text-[#B8C0CC]";
const muted = "text-[11px] leading-5 text-[#9297b4]";

function PanelHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-2.5 border-b border-[#29294f] px-4 py-3.5 sm:px-5">
      <Icon size={15} className="mt-0.5 shrink-0 text-[#B8C0CC]" />
      <div className="min-w-0">
        <h2 className="text-xs font-semibold text-[#F5F5F5]">{title}</h2>
        {description && <p className={`mt-1 ${muted}`}>{description}</p>}
      </div>
    </div>
  );
}

function Field({ label: fieldLabel, name, value, onChange, placeholder, type = "text", maxLength }) {
  return (
    <label className="block min-w-0">
      <span className={label}>{fieldLabel}</span>
      <input
        className={field}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    </label>
  );
}

function SaveActions({ onCancel }) {
  return (
    <div className="flex flex-wrap justify-end gap-2 border-t border-[#29294f] px-4 py-3.5 sm:px-5">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-sm border border-[#33335a] px-4 py-2 text-[11px] font-medium text-[#B8C0CC] transition hover:border-[#55557b] hover:text-[#F5F5F5]"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="rounded-sm border border-[#997E25] bg-[#997E25]/10 px-4 py-2 text-[11px] font-semibold text-[#FFC300] transition hover:bg-[#997E25]/20"
      >
        Save changes
      </button>
    </div>
  );
}

function Toggle({ checked, onChange, label: toggleLabel }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={toggleLabel}
      onClick={() => onChange(!checked)}
      className={`relative h-[18px] w-[34px] shrink-0 rounded-full border transition ${
        checked
          ? "border-[#997E25] bg-[#997E25]"
          : "border-[#4a4a6b] bg-[#29294a]"
      }`}
    >
      <span
        className={`absolute top-[2px] h-3 w-3 rounded-full bg-[#F5F5F5] transition-all ${
          checked ? "left-[17px]" : "left-[2px]"
        }`}
      />
    </button>
  );
}

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#F5F5F5]">{title}</p>
        {description && <p className={`mt-1 ${muted}`}>{description}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function ProfileSettings() {
  const initial = {
    username: "YoussefElHiv",
    bio: "Chess player",
  };
  const [form, setForm] = useState(initial);
  const [avatarName, setAvatarName] = useState("");

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const reset = () => {
    setForm(initial);
    setAvatarName("");
  };

  return (
    <form
      className={`${panel} overflow-hidden`}
      onSubmit={(event) => event.preventDefault()}
    >
      <PanelHeading
        icon={UserRound}
        title="Profile information"
        description="Update the information other players see on your profile."
      />

      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full border border-[#3a3269] bg-[#21194b] text-xl font-semibold text-[#FFC300]">
            {form.username.slice(0, 1).toUpperCase() || "?"}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#F5F5F5]">Profile picture</p>
            <p className={`mt-1 ${muted}`}>
              {avatarName || "Choose a picture to use as your profile photo."}
            </p>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#33335a] px-3 py-2 text-[11px] font-medium text-[#B8C0CC] transition hover:border-[#997E25] hover:text-[#FFC300]">
              <ImagePlus size={13} />
              Change picture
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) =>
                  setAvatarName(event.target.files?.[0]?.name || "")
                }
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Username"
            name="username"
            value={form.username}
            onChange={update}
            placeholder="Enter your username"
            maxLength={24}
          />
          <label className="block min-w-0">
            <span className={label}>Bio</span>
            <textarea
              className={`${field} min-h-[42px] resize-y`}
              name="bio"
              value={form.bio}
              onChange={update}
              placeholder="Tell other players about yourself"
              maxLength={120}
              rows={2}
            />
            <span className="mt-1 block text-right text-[10px] text-[#777b9b]">
              {form.bio.length}/120
            </span>
          </label>
        </div>
      </div>

      <SaveActions onCancel={reset} />
    </form>
  );
}

function GeneralSettings() {
  const [password, setPassword] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  const updatePassword = (event) => {
    const { name, value } = event.target;
    setPassword((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <form
        className={`${panel} overflow-hidden`}
        onSubmit={(event) => event.preventDefault()}
      >
        <PanelHeading
          icon={KeyRound}
          title="Change password"
          description="Choose a strong password for your account."
        />
        <div className="space-y-4 p-4 sm:p-5">
          {[
            ["Current password", "current"],
            ["New password", "next"],
            ["Confirm new password", "confirm"],
          ].map(([fieldLabel, name]) => (
            <label className="block" key={name}>
              <span className={label}>{fieldLabel}</span>
              <span className="relative block">
                <input
                  className={`${field} pr-10`}
                  type={showPassword ? "text" : "password"}
                  name={name}
                  value={password[name]}
                  onChange={updatePassword}
                  placeholder={fieldLabel}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8589a8] transition hover:text-[#F5F5F5]"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </span>
            </label>
          ))}
        </div>
        <SaveActions
          onCancel={() =>
            setPassword({ current: "", next: "", confirm: "" })
          }
        />
      </form>

      <section className={`${panel} overflow-hidden`}>
        <PanelHeading
          icon={ShieldCheck}
          title="Two-factor authentication"
          description="Add another layer of security to your account."
        />
        <div className="p-4 sm:p-5">
          <ToggleRow
            title="Enable two-factor authentication"
            description="Require a verification code when signing in."
            checked={twoFactor}
            onChange={setTwoFactor}
          />
          <div className="mt-2 border-t border-[#29294f] pt-3">
            <p className="text-[11px] leading-5 text-[#9297b4]">
              {twoFactor
                ? "Two-factor authentication is selected. Connect this control to your verification setup flow."
                : "Two-factor authentication is currently disabled."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function GameSettings() {
  const [settings, setSettings] = useState({
    premove: true,
    autoQueen: true,
    boardSound: true,
  });

  const change = (key) =>
    setSettings((current) => ({ ...current, [key]: !current[key] }));

  return (
    <section className={`${panel} overflow-hidden`}>
      <PanelHeading
        icon={Gamepad2}
        title="Game preferences"
        description="Choose how games behave when you play."
      />
      <div className="divide-y divide-[#29294f] px-4 sm:px-5">
        <ToggleRow
          title="Enable premove"
          description="Allow your next move to be queued while your opponent is thinking."
          checked={settings.premove}
          onChange={() => change("premove")}
        />
        <ToggleRow
          title="Automatically promote to queen"
          description="Promote pawns to a queen automatically when they reach the last rank."
          checked={settings.autoQueen}
          onChange={() => change("autoQueen")}
        />
        <ToggleRow
          title="Enable board sounds"
          description="Play sound effects when pieces move or a game event occurs."
          checked={settings.boardSound}
          onChange={() => change("boardSound")}
        />
      </div>
      <div className="flex justify-end border-t border-[#29294f] px-4 py-3.5 sm:px-5">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-sm border border-[#997E25] bg-[#997E25]/10 px-4 py-2 text-[11px] font-semibold text-[#FFC300] transition hover:bg-[#997E25]/20"
        >
          <Check size={13} />
          Save changes
        </button>
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <main className="mx-auto w-full max-w-[1440px] px-3 py-5 sm:px-5 lg:px-8">
      <div className="mb-4">
        <h1 className="text-base font-semibold text-[#F5F5F5]">Settings</h1>
        <p className="mt-1 text-[11px] text-[#9297b4]">
          Manage your account and game preferences.
        </p>
      </div>

      <nav
        aria-label="Settings sections"
        className="mb-5 flex overflow-x-auto border-b border-[#29294f]"
      >
        {tabs.map(({ id, label: tabLabel, icon: Icon }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={selected ? "page" : undefined}
              className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-[11px] font-medium transition sm:px-5 ${
                selected
                  ? "text-[#FFC300]"
                  : "text-[#858aa8] hover:text-[#D4D7E5]"
              }`}
            >
              <Icon size={13} />
              {tabLabel}
              {selected && (
                <span className="absolute inset-x-4 bottom-0 h-[2px] bg-[#997E25] sm:inset-x-5" />
              )}
            </button>
          );
        })}
      </nav>

      {activeTab === "profile" && <ProfileSettings />}
      {activeTab === "general" && <GeneralSettings />}
      {activeTab === "game" && <GameSettings />}
    </main>
  );
}


import { SquarePen, User, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { validateUsername } from "../functions/errorFunc";
// Keep your existing api import as well.

export default function ProfileSettings() {

    const [username, setUsername] = useState("testUser");
    const [bio, setBio] = useState("testBio");

    const [newUsername, setNewUsername] = useState(username);
    const [emptyUsername, setEmptyUsername] = useState("");
    const [newBio, setNewBio] = useState(bio);

    useEffect(() => {

        const getProfileDate = async () => {
            try {
                const response = await api.get("/settings/profile-data");

                setUsername(response?.data?.username);
                setNewUsername(response?.data?.username);

                setBio(response?.data?.bio);
                setNewBio(response?.data?.bio);

                setEmptyUsername("");

            } catch (e) {
                console.log(e);
            }
        };

        getProfileDate();

    }, []);

    const settingBio = (value) => {
        if (value.length <= 20) {
            setNewBio(value);
        }
    };

    const updateBio = () => {

    };

    const updateUsername = () => {

    };

    return (
        <div className="w-full space-y-6">

            {/* Username section */}
            <section className="rounded-xl border border-border_color bg-[#16233e85] p-5 sm:p-6">

                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#997E25]/15">
                        <User size={18} className="text-[#FFC300]" />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-text_primary">
                            Change username
                        </h3>
                        <p className="mt-1 text-[11px] text-text_secondary">
                            Update the username displayed on your profile.
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="username"
                        className="text-xs font-medium text-text_secondary"
                    >
                        Username
                    </label>

                    <input
                        value={newUsername}
                        id="username"
                        placeholder="Enter a username"
                        type="text"
                        onChange={(e) => {
                            const value = e.currentTarget.value;
                            setNewUsername(value);
                            validateUsername(value, setEmptyUsername);
                        }}
                        className={`w-full rounded-lg border bg-[#10182B] px-4 py-3 text-sm text-text_primary outline-none transition-colors
                        placeholder:text-[#777b9b] focus:border-[#997E25]
                        ${emptyUsername ? "border-red-800" : "border-border_color"}`}
                    />

                    {emptyUsername && (
                        <p className="text-xs text-error_text">
                            {emptyUsername}
                        </p>
                    )}
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        id="changeUsernameButton"
                        onClick={updateUsername}
                        disabled={
                            newUsername === username ||
                            emptyUsername !== ""
                        }
                        className="flex items-center gap-2 rounded-lg border border-[#997E25] bg-[#997E25] px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#FFC300] hover:text-[#10182B] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#997E25] disabled:hover:text-white"
                    >
                        <Check size={14} />
                        Update username
                    </button>
                </div>

            </section>

            {/* Bio section */}
            <section className="rounded-xl border border-border_color bg-[#16233e85] p-5 sm:p-6">

                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#997E25]/15">
                        <SquarePen size={18} className="text-[#FFC300]" />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-text_primary">
                            Update bio
                        </h3>
                        <p className="mt-1 text-[11px] text-text_secondary">
                            Tell other players a little about yourself.
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-text_secondary">
                            Bio
                        </label>

                        <span className="text-[11px] font-medium text-text_secondary">
                            {newBio.length}/20
                        </span>
                    </div>

                    <input
                        value={newBio}
                        placeholder="Write something about yourself..."
                        type="text"
                        maxLength={20}
                        onChange={(e) => settingBio(e.currentTarget.value)}
                        className="w-full rounded-lg border border-border_color bg-[#10182B] px-4 py-3 text-sm text-text_primary outline-none transition-colors placeholder:text-[#777b9b] focus:border-[#997E25]"
                    />
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        id="changeBioButton"
                        onClick={updateBio}
                        disabled={newBio === bio}
                        className="flex items-center gap-2 rounded-lg border border-[#997E25] bg-[#997E25] px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#FFC300] hover:text-[#10182B] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#997E25] disabled:hover:text-white"
                    >
                        <Check size={14} />
                        Update bio
                    </button>
                </div>

            </section>

        </div>
    );
}

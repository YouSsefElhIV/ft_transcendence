

export default function SettingsDialog({settingRef}) {
  return (
    <dialog
      ref={settingRef}
      className="bg-[#222e4a] text-white rounded-xl p-6 w-1/3 m-auto "
    >
      <div className="flex flex-col justify-center items-center">
        <h2 className="text-xl">GAME SETTINGS</h2>

        {/* game settings here !!!! */}

        <hr className="h-1 w-full border-0 bg-red-600"/>
      </div>
    </dialog>
  );
}

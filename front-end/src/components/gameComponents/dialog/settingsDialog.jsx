

export default function SettingsDialog({settingRef}) {
  return (
    <dialog
      ref={settingRef}
      className="bg-[#222e4a] text-white rounded-xl p-6 m-auto h-[50%]"
    >
      <div className="flex flex-col justify-center items-center">
        <h2 className="text-xl">GAME SETTINGS</h2>
        {/* game settings here !!!! */}
      </div>
    </dialog>
  );
}

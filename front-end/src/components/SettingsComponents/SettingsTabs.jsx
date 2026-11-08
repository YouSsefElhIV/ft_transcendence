

export default function SettingsTabs ( { title, tabSelected, setTabSelected, icon:Icon } ){
    return(
        <div className={`flex items-center justify-evenly border-b-[1px] border-border_color p-3 hover:cursor-pointer
        hover:bg-secondary hover:rounded-md hover:rounded-br-none hover:rounded-tl-none ${tabSelected === title ? "border-l-[1px] border-l-solid rounded-md rounded-tl-none rounded-br-none border-golden bg-secondary" : ""}`} onClick={ () => setTabSelected(title)}>
            <Icon className={`opacity-80 ${tabSelected === title ? "text-golden" : "text-text_primary"}`} size={20} strokeWidth={1} />
            <label className={`text-[8px] hidden sm:block ${tabSelected === title ? "text-golden" : "text-text_secondary"}`}> { title } </label>
        </div>
    )
}
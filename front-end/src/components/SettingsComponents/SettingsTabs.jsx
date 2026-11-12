
export default function SettingsTabs ( { title, tabSelected, setTabSelected, icon:Icon } ){
    return(
        <div className={`flex items-center justify-between border-b-[1px] border-border_color p-3 hover:cursor-pointer
        hover:rounded-md hover:rounded-br-none hover:rounded-tl-none
        ${tabSelected === title ? "border-l-[1px] border-l-solid rounded-md rounded-tl-none rounded-br-none border-golden bg-light_golden/25" : "hover:bg-secondary"}`} onClick={ () => setTabSelected(title)}>
            <Icon className={`opacity-80 ${tabSelected === title ? "text-golden" : "text-text_primary"}`} size={20} strokeWidth={1.4} />
            <label className={`text-[11px] text-center font-medium hidden sm:block ${tabSelected === title ? "text-golden" : "text-text_secondary"}`}> { title } </label>
        </div>
    )
}
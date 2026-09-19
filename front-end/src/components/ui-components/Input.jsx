

function Input(props){
    return (
    <>
        <input onChange={props.onChange} onBlur={props.onBlur} className={`placeholder:text-text_secondary placeholder:font-light
        ${props.empty === false ? "bg-secondary" : "bg-error_bg border-2 border-error_border focus:outline-none"} w-full h-12 lg:h-14 rounded-lg
        hover:placeholder:opacity-60 hover:border-2 hover:border-hover_border
        pl-16 lg:pl-24 mb-5 text-text_secondary  text-[clamp(17px,1.2vw,22px)]`}
        placeholder={props.placeholder} type={props.type}></input>
    </>);
ƒ}

export default Input;

function GoldenButton(props){

    return (
        <>
            <button disabled={props.disable === 5} className={`flex disabled:cursor-not-allowed disabled:bg-transparent disabled:border-1 
            disabled:border-golden items-center justify-center gap-3 text-text_primary bg-golden transition-colors duration-500 mt-2 w-full 
            h-[50px] lg:h-[60px] xl:h-[65px] text-[clamp(15px,1.2vw,20px)] font-semibold
            hover:opacity-85 rounded-md  border-secondary border-[1px]`}
                    onClick={props.onClick}>
                {props.placeholder}
                {props.image &&  <props.image src={props.image} className={`${props.disable === 0 ? "opacity-65" : "opacity-100"} h-[clamp(20px,1.2vw,35px)]
                 ${props.loading ? "animate-spin" : ""}`}/>}
                </button>
        </>
    );
}

export default GoldenButton;
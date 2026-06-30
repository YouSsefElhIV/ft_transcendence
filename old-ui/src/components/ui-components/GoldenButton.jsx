

function GoldenButton(props){
    return (
        <>
            <button disabled={props.disable === 0} className={props.className}>
                {props.image && <props.image src={props.image} className={`${props.disable === 0 ? "opacity-65" : "opacity-100"} h-[clamp(20px,1.2vw,35px)]`}/>}
                {props.placeholder}
                </button>
        </>
    );
}

export default GoldenButton;
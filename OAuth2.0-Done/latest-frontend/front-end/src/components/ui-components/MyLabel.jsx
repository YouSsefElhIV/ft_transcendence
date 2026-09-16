

function MyLabel(props){
    return (
        <label className={`text-text_primary text-[clamp(15px,1.2vw,20px)] font-medium ml-1`}>{props.text}</label>
    );
}

export default MyLabel;
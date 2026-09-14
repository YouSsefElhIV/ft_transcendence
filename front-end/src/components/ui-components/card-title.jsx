

function CardTitle(props){
    return (
        <>
            <div className={`flex justify-start font-inter font-bold text-text_primary
            text-[clamp(15px,1.5vw,40px)] text-center`}>
                {props.title}
            </div>
        </>
    );
}

export default CardTitle;


function CardTitle(props){
    return (
        <>
            <div className="flex justify-center font-inter font-bold text-[#BCC4BF] text-[clamp(30px,2.5vw,40px)] text-center">
                {props.title}
            </div>
        </>
    );
}

export default CardTitle;
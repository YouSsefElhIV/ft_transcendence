
function Input(props){
    return (
    <>
        <input className="placeholder:text-black placeholder:font-light bg-[#BCC4BF] w-full h-16 rounded-lg
        pl-14 mb-5" placeholder={props.placeholder} type={props.type}></input>
    </>);
}

export default Input
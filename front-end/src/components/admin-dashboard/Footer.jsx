


export default function Footer(){
    return (
        <div className="w-full flex justify-around items-center border-t-[1px] border-border_color bg-secondary p-1">
            <div></div>
            <div className="text-gray-400 text-[clamp(10px,1vw,12px)] gap-10 flex">
                <a className="hover:text-text_primary" href="/about">About</a>
                <a className="hover:text-text_primary" href="/terms-of-service">Terms of Service</a>
                <a className="hover:text-text_primary" href="/privacy-policy">Privacy Policy</a>
                <a className="hover:text-text_primary" href="/contact">Contact</a>
            </div>
            <div className="text-text_secondary text-[clamp(10px,1vw,12px)] font-semibold">
                © 2026 2chess. All rights reserved.
            </div>
        </div>
    )
}




export default function Footer(){
    return (
        <div className="w-full flex justify-around items-center border-t-[1px] border-border_color bg-secondary p-1 sm:flex-row flex-col gap-1 sm:gap-0">
            <div></div>
            <div className="text-gray-400 text-[10px] sm:gap-10 gap-3 flex">
                <a className="hover:text-text_primary" href="/terms-of-service">Terms of Service</a>
                <a className="hover:text-text_primary" href="/privacy-policy">Privacy Policy</a>
                <a className="hover:text-text_primary" href="/contact">Contact</a>
            </div>
            <div className="text-text_secondary text-[10px] font-semibold">
                © 2026 2chess. All rights reserved.
            </div>
        </div>
    )
}
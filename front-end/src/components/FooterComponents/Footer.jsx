import { Link } from "react-router-dom";

const linkClass = "hover:text-text_primary focus-visible:text-text_primary focus-visible:outline-none focus-visible:underline";

export default function Footer(){
    return (
        <footer className="w-full flex justify-around items-center border-t-[1px] border-border_color bg-secondary p-1 sm:flex-row flex-col gap-1 sm:gap-0">
            <div aria-hidden="true"></div>
            <nav aria-label="Legal" className="text-gray-400 text-xs sm:gap-10 gap-3 flex">
                <Link className={linkClass} to="/terms-of-service">Terms of Service</Link>
                <Link className={linkClass} to="/privacy-policy">Privacy Policy</Link>
                <Link className={linkClass} to="/contact">Contact</Link>
            </nav>
            <p className="text-text_secondary text-xs font-semibold">
                © 2026 2Chess. All rights reserved.
            </p>
        </footer>
    )
}
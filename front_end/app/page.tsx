import Image from "next/image";
import Link from "next/link";

import Nav from "./comp/nav";
import Side from "./comp/Side";
import { redirect } from "next/dist/server/api-utils";





export default function Home() {
  return (
    <main className="h-screen m-0">
      
      {/* <Nav/> */}
      {/* <Side/> */}
      {/* <h1>QWEEETTRRETTYR</h1>
      <Link href="/game">go to play</Link> */}
      <nav className="h-full bg-[#0e121d] p-0.5 w-[7%]">
        <div className="p-4">
          <h4 className="text-cyan-100 text-3xl">Ft_Chess</h4>
        </div>
        <Link href="/game" className="btn btn-neutral btn-outline flex mt-8">
          <Image src="/play-white.svg" width={30} height={30} alt="Start Game" loading="eager"/>
          Play
        </Link>
      </nav>
    </main>
  );
}

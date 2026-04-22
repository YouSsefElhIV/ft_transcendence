import Image from "next/image";
import Link from "next/link";

import Nav from "./comp/nav";
import Side from "./comp/side";

export default function Home() {
  return (
    <main className="h-screen m-0">

      {/* <Nav/> */}
      <Side/>
      {/* <h1>QWEEETTRRETTYR</h1>
      <Link href="/game">go to play</Link> */}
    </main>
  );
}

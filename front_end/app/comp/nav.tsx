'use client';

import Link from 'next/link';
import Image from 'next/image';
import React from 'react'


// interface notifacation
// {
//   id: number;
//   name: string;
// }


// const get_nots = async ()
// {
//   const res = await fetch("https://jsonplaceholder.typicode.com/comments");

//   const nots: notifacation[] = await res.json();

//   return (
//     <>
//       <ul>
//         {nots.map(not => <li key={not.id}>{not.name}</li>)}
//       </ul>
//     </>
//   )

// }

// function get_string(std)
// {
//   if (std.length >= 20)
//     return (std.substring(0, 20) + " ...");
//   else
//     return (std);
// }


// const get_nots = async () => {
  // try {
  //   const res = await fetch('https://jsonplaceholder.typicode.com/comments');
    
  //   if (!res.ok) {
  //     throw new Error('Failed to fetch notifications');
  //   }
    
  //   const nots: notification[] = await res.json();

  //   // Get the last 5 notifications
  //   const lastFiveNots = nots.slice(-5);

  //   console.log(lastFiveNots.length);

  //   return (
  //     <tbody className="table table-zebra">
  //       {lastFiveNots.map(not => (
  //         <tr key={not.id}>
  //           <td>{get_string(not.name)}</td>
  //         </tr>
  //       ))}
  //     </tbody>
  //   );
  // } catch (error) {
    // console.error(error);
    // return <div>Error loading notifications</div>;
  // }
// };





// function  calulat_nots() {

//   // We should to add logic to get total of notifacation from DB and return it .
//   return (8);
// }


function nav() {
  return (
    <>
      <div className="flex-1 bg-[#0e121d] hidden lg:block">
        <div className="p-4">
            <h4 className="text-cyan-100 text-3xl">Ft_Chess</h4>
        </div>
        <Link href="/game" className="btn btn-neutral btn-outline flex mt-8">
            <Image src="../play-white.svg" width={30} height={30} alt="Start Game" loading="eager" />
            Play
        </Link>
        </div>
      
    </>
  )
}


export default nav
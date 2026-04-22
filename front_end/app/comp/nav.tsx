'use client';

import React from 'react'


interface notifacation
{
  id: number;
  name: string;
}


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

function get_string(std)
{
  if (std.length >= 20)
    return (std.substring(0, 20) + " ...");
  else
    return (std);
}


const get_nots = async () => {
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
    return <div>Error loading notifications</div>;
  // }
};





function  calulat_nots() {

  // We should to add logic to get total of notifacation from DB and return it .
  return (8);
}


function nav() {
  return (
    <>
      <div className="navbar bg-error-content shadow-sm text-neutral-content h-0 m-0">
        <div className="flex-1">
            <label htmlFor="my-drawer-4" aria-label="open sidebar" className="btn btn-square btn-ghost m-4">
              <a className="btn btn-ghost text-xl" htmlFor="my-drawer-4" aria-label="open sidebar">CHESS</a>
            </label>
        </div>
        <div className="flex-none">
          <div className="dropdown dropdown-end">
            <div tabIndex="0" role="button" className="btn btn-ghost btn-circle">
              <button className="btn btn-ghost btn-circle">
      <div className="indicator">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /> </svg>
        <span className="badge badge-xs badge-primary indicator-item">{calulat_nots()}</span>
      </div>
    </button>
            </div>
            <div
              tabIndex="0"
              className="alert alert-horizontal dropdown-content bg-base-100 z-1 mt-3 w-52 shadow">
              <div className="alert-horizontal">

                <span className='text-info'>{get_nots()}</span>
                <div className="card-actions">
                  <button className="btn btn-primary btn-block">View notifacation</button>
                </div>
              </div>
            </div>
          </div>
          <div className="dropdown dropdown-end">
            <div tabIndex="0" role="button" className="btn btn-ghost btn-circle avatar">
              <div className="w-10 rounded-full">
                <img
                  alt="Name of user"
                  
                  // We should to replace this link with user image profile from DB.

                  src="https://cdn-icons-png.freepik.com/256/15809/15809952.png?semt=ais_white_label" />
              </div>
            </div>
            <ul
              tabIndex="-1"
              className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
              <li>
                <a className="justify-between">
                  Profile
                  <span className="badge">New</span>
                </a>
              </li>
              <li><a>Settings</a></li>
              <li><a>Logout</a></li>
            </ul>
          </div>
        </div>
        
      </div>
      
    </>
  )
}


export default nav
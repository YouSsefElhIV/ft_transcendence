// 'use client';

// import { useState } from "react";

// export default function Board() {
//   const [markedPieces, setMarkedPieces] = useState(new Set());

//   const handleRightClick = (e, id) => {
//     e.preventDefault();

//     setMarkedPieces(prev => {
//       const newSet = new Set(prev);
//       if (newSet.has(id)) {
//         newSet.delete(id);
//       } else {
//         newSet.add(id);
//       }
//       return newSet;
//     });
//   };

//   const pieces = [
//     { id: "w-rook-1", src: "game/white/w_rook.png" },
//     { id: "w-rook-2", src: "game/white/w_rook.png" },
//   ];

//   return (
//     <div style={{ display: "flex", gap: "10px" }}>
//       {pieces.map(piece => (
//         <img
//           key={piece.id}
//           src={piece.src}
//           onContextMenu={(e) => handleRightClick(e, piece.id)}
//           style={{
//             cursor: "grab",
//             backgroundColor: markedPieces.has(piece.id)
//               ? "red"
//               : "transparent",
//             borderRadius: "6px",
//           }}
//         />
//       ))}
//     </div>
//   );
// }

import React from "react";


export  function    sendMsg(formData: any)
{
    const data = formData.get("msg");
    console.log(data);

    return
}

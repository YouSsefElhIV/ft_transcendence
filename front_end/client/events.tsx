'use client';
// export function	changeBackground()
// {
//     console.log(this);
// }

let oldColor: any;
let i: number= 0;

export function changeBackground(event: React.MouseEvent<HTMLDivElement>) {
    // console.log("Element ID:", event.currentTarget.id);
    let newColor: any;
    const elemnt = event.currentTarget;
    const ids = elemnt.id;

    if (i === 0)
    {
        oldColor = elemnt.style.backgroundColor;
        i++;
    }

    if (ids.includes("black"))
        newColor = "#AA4A44";
    else
        newColor = "#EE4B2B";

    if (elemnt.style.backgroundColor === oldColor)
        elemnt.style.backgroundColor = newColor;
    else
        elemnt.style.backgroundColor = oldColor;
}
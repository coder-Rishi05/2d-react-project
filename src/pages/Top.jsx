import React from "react";

const Top = () => {
  return (
    <div>
      <div className=" w-full h-full bg-red-600/50 border  flex items-top justify-center px-20 ">
        <div className="top  py-10 w-full ">
          <h1 className="text-[15vw] leading-10 font-extrabold font-['Germania-One']">
            Portfolio
          </h1>
          <h1 className="text-[15vw] font-extrabold font-['Germania-One']">
            Website
          </h1>
        </div>
      </div>
        <div className="mid w-full flex items-center justify-center py-4 px-20 rounded-4xl border-4" >
            <div className="nav px-30 rounded-full border mt-4  flex items-center justify-between gap-4">
                <li className="text-sm px-6 m-2 bg-pink-500/40 rounded-full list-none py-4 font-medium " >Projects</li>
                <li className="text-sm list-none py-4 font-medium " >CV</li>
                <li className="text-sm list-none py-4 font-medium " >About Me</li>
            </div>
        </div>
        <div className="bottom w-1/2 h-1/2 bg-green-500 border rounded ">
            <h2>Hi I am Rishi A ui/ux designer</h2>
        </div>
    </div>
  );
};

export default Top;

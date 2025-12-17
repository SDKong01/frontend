import React, { useState } from "react";
import Image from "next/image";
import { Input } from "../ui/input";

const SearchIconUrl = "/icons/search.svg";

interface PaginatedLayoutProps {
  title: string;
  children: React.ReactNode;
}

const PaginatedLayout: React.FC<PaginatedLayoutProps> = ({
  title, children,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const handleChange = () => {
  };

  return (
    <div className="mx-4 sm:mx-6 md:mx-8 lg:mx-12 xl:mx-16">
      <div className="flex justify-between flex-start lg:items-end md:items-end sm:flex-start flex-wrap mb-10">
        <div className="flex items-end sm:justify-between lg:justify-center gap-[32px] lg:w-auto sm:w-auto">
          <div className="">
            <p className="text-[#0F172A] !text-[30px] font-bold">
              {title}
            </p>

          </div>
        </div>
        <div className='ml-2 w-96 rounded-full relative bg-white'>
          <Image src={SearchIconUrl} alt="Search" className="absolute left-2 top-2 text-muted-foreground" width={20} height={20} />
          <Input type="search" placeholder="Search" className="pl-8 font-nunito rounded-full border-none focus:outline-none ring-0 focus-visible:right-0 focus:box-shadow-none" onChange={() => { }} />
        </div>
        <div className="chaticon lg:block">
          {/* <div className="shadow-[1px_1px_13px_7px_#4ade8050] rounded-full w-fit">
            <Image
              className=""
              src={GoogleBardIcon}
              alt=""
              height={50}
              width={50}
            />
          </div> */}
        </div>
      </div>
      {children}
    </div>
  );
};

export default PaginatedLayout;

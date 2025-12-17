"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const ImportDataIconUrl = "/icons/import-data.svg";
const OpenDataIconUrl = "/icons/open-data.svg";

const Home = () => {
  const router = useRouter();

  const [hoveredCard, setHoveredCard] = useState<number>(0);

  const navigateToPage = (navigateTo: string) => {
    router.push(navigateTo);
  };

  const handleCardHover = (id: number) => {
    setHoveredCard(id);
  };

  const handleCardLeave = () => {
    setHoveredCard(0);
  };

  const dashboardOptions = useMemo(
    () => [
      {
        id: 1,
        header: "Create Pipeline",
        description:
          "Effortlessly manage your data lifecycle with KIMBALL. Import new data seamlessly, consolidate and transform it for consistency, define key relationships, and publish it in an analytics-ready format. Our intuitive interface and powerful automation tools ensure your data is always prepared for deep insights and strategic decision-making.",
        buttonLabel: "Start Import",
        buttonHoveredColor: "bg-blue-200 text-blue-900",
        aiHelperIconColor: "text-blue-300",
        icon: (
          <Image
            src={ImportDataIconUrl}
            alt="Import Data"
            className="text-blue-300"
            width={64}
            height={64}
          />
        ),
        navigateTo: "/kimball_legacy/pipeline/new",
      },
      {
        id: 2,
        header: "Manage Pipelines",
        description:
          "Data pipelines repository, giving you seamless access to all your published datasets. Effortlessly explore, search, and manage your structured data, ensuring it's always ready for analysis. Stay in control of your data assets and unlock insights with an intuitive, analytics-ready catalog designed for efficiency.",
        buttonLabel: "View Data Pipelines",
        buttonHoveredColor: "bg-blue-200 text-blue-900",
        aiHelperIconColor: "text-amber-400",
        icon: (
          <Image
            src={OpenDataIconUrl}
            className="text-blue-300"
            alt="Open Data"
            width={64}
            height={64}
          />
        ),
        navigateTo: "/kimball_legacy/pipeline",
      },
      {
        id: 3,
        header: "My K-Atalog",
        description:
          "My K-Atalog is your personal data repository, giving you seamless access to all your published datasets. Effortlessly explore, search, and manage your structured data, ensuring it's always ready for analysis. Stay in control of your data assets and unlock insights with an intuitive, analytics-ready catalog designed for efficiency.",
        buttonLabel: "View My K-Atalog",
        buttonHoveredColor: "bg-blue-200 text-blue-900",
        aiHelperIconColor: "text-amber-400",
        icon: (
          <Image
            src={OpenDataIconUrl}
            className="text-blue-300"
            alt="Open Data"
            width={64}
            height={64}
          />
        ),
        navigateTo: "/kimball_legacy/",
      },
    ],
    []
  );


  return (
    <>
      <div className="p-4 sm:p-8 bg-slate-100 min-h-screen">
        <div className="container mx-auto px-0 sm:px-6 lg:px-8 max-w-7xl gap-4 relative">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col">

              <div className="flex justify-between mt-4 sm:mt-8 lg:mt-4">

                <div className="mb-5 sm:mb-8 md:mb-20 lg:mb-20">
                  <p className="font-bold text-3xl sm:text-4xl md:text-5xl lg:text-5xl text-slate-900 mb-4">
                    Dashboard
                  </p>
                  <h3 className="text-slate-600 text-base sm:text-xl md:text-2xl lg:text-2xl font-semibold">
                    Select your starting option and unleash AI power with
                    KIMBALL
                  </h3>
                </div>
                
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-4">
            {dashboardOptions.map((option) => {
              const unHoveredTextColor = "text-slate-900";
              const hoveredButtonColor = "bg-blue-200 text-blue-900";
              return (
                <div
                  key={option.id}
                  onMouseEnter={() => handleCardHover(option.id)}
                  onMouseLeave={handleCardLeave}
                >
                  <div className="transition-all duration-1000 mb-4 lg:mb-0 border border-slate-200 rounded-md bg-white p-4 sm:p-5 md:p-8 lg:p-8 text-center min-h-96 flex items-center justify-between flex-col relative">
                    <div className="h-32 transition-all duration-1000">
                      {option.icon}
                    </div>
                    <div className="flex-1">
                      <h5
                        className={`transition duration-1000 pb-2 mt-8 ${unHoveredTextColor} font-bold text-xl tracking-tight`}
                      >
                        {option.header}
                      </h5>
                      <p
                        className={`${unHoveredTextColor} text-sm font-normal leading-6`}
                      >
                        {option.description}
                      </p>
                    </div>
                    <div className="w-full">
                      <button
                        onClick={() => navigateToPage(option.navigateTo)}
                        className={`transition-all duration-1000 py-2 px-4 mt-6 w-fit mx-auto ${hoveredButtonColor} text-sm h-10 rounded font-bold`}
                      >
                        {option.buttonLabel}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="max-w-3xl mx-auto mt-5 sm:mt-5 md:mt-16 lg:mt-16">
          <span className="text-slate-400 font-semibold text-xs">
            <span className="text-slate-600">Copyright © 2025 KAINAM.</span> All
            Rights Reserved. Unauthorized reproduction, distribution, or
            transmission of this content, whether by electronic means or
            otherwise, is strictly prohibited without prior written consent. For
            inquiries, contact us at{" "}
            <a href="mailto:admin@kainam.ai">admin@kainam.ai</a>
          </span>
        </div>
      </div>
    </>
  );
};

export default Home;

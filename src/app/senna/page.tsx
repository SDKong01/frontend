"use client";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import FlowsLayout from "@/components/layouts/SennaFlowsLayout";

// Image Icon Component (SVG)
const DesignEZMLIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="152" height="120" fill="none" className={className}><path fill="#DBDBDB" d="M0 0h152v120H0z"></path><path fill="#fff" d="M-594-757a2 2 0 0 1 2-2h18467c1.1 0 2 .895 2 2v7623c0 1.1-.9 2-2 2H-592c-1.104 0-2-.9-2-2z"></path><path fill="#000" fillOpacity="0.1" d="M-592-758h18467v-2H-592zm18468 1v7623h2V-757zm-1 7624H-592v2h18467zm-18468-1V-757h-2v7623zm1 1c-.552 0-1-.45-1-1h-2c0 1.66 1.344 3 3 3zm18468-1c0 .55-.4 1-1 1v2c1.7 0 3-1.34 3-3zm-1-7624c.6 0 1 .448 1 1h2c0-1.657-1.3-3-3-3zm-18467-2a3 3 0 0 0-3 3h2a1 1 0 0 1 1-1z"></path><path fill="#404040" d="M-494-657a2 2 0 0 1 2-2h7974c1.1 0 2 .895 2 2V895c0 1.104-.9 2-2 2H-492a2 2 0 0 1-2-2z"></path><path fill="#fff" fillOpacity="0.1" d="M-492-658h7974v-2H-492zm7975 1V895h2V-657zm-1 1553H-492v2h7974zm-7975-1V-657h-2V895zm1 1a1 1 0 0 1-1-1h-2a3 3 0 0 0 3 3zm7975-1c0 .552-.45 1-1 1v2c1.66 0 3-1.343 3-3zm-1-1553c.55 0 1 .448 1 1h2c0-1.657-1.34-3-3-3zm-7974-2a3 3 0 0 0-3 3h2a1 1 0 0 1 1-1z"></path><g clipPath="url(#design-ezml_svg__a)"><path fill="#F1F5F9" d="M-247-366h1440v958H-247z"></path><g filter="url(#design-ezml_svg__b)"><circle cx="-35" cy="380" r="212" fill="#DCFCE7"></circle></g><rect width="349" height="457" x="-98.5" y="-31.5" fill="#fff" rx="5.5"></rect><rect width="349" height="457" x="-98.5" y="-31.5" stroke="#E2E8F0" rx="5.5"></rect><path fill="currentColor" stroke="#fff" d="M121.741 76.831v.284l.243.145 27.929 16.675c.618.372 1 1.14 1 1.753 0 .787-.395 1.546-1 1.91h-.001l-28.969 17.582c-.458.153-.829.268-1.185.268-.475 0-.794-.01-1.118-.227l-.011-.007-.01-.006-28.552-17.143-.117-.07-.137-.002-50.43-.311-.503-.003v19.672c0 1.128-1.02 2.149-2.138 2.149H3.225c-1.118 0-2.138-1.021-2.138-2.149v-43.48c0-1.13 1.02-2.15 2.138-2.15h14.62V54.7c0-1.128 1.02-2.15 2.139-2.15H67.04l-.006-.505-.156-13.09-.005-.495H41.087c-1.119 0-2.138-1.02-2.138-2.15V2.65c0-1.128 1.02-2.149 2.138-2.149h56.016c1.119 0 2.138 1.02 2.138 2.15V17.33h20.362c1.118 0 2.138 1.021 2.138 2.15zM43.724 4.955h-.5v29.207h51.741V4.955h-51.24Zm-9.62 110.09h.5V75.864H5.363v39.181h28.741Zm-12.138-43.98v.5h14.62c1.239 0 2.15.988 2.294 2.178V93.38l.497.003 50.43.312h.14l.121-.072 27.155-16.364.242-.145v-55.64h-18.38v14.682c0 1.128-1.019 2.15-2.137 2.15H71.15l.005.504.155 15.735v.003c0 .492-.26 1.143-.63 1.515-.382.384-.879.632-1.508.632H21.966v14.37Zm97.381 39.546.256.153.256-.153 24.051-14.337.721-.43-.721-.43-24.051-14.337-.256-.153-.256.153-24.051 14.338-.721.43.72.429z"></path></g><defs><clipPath id="design-ezml_svg__a"><path fill="#fff" d="M-247-366h1440v958H-247z"></path></clipPath><filter id="design-ezml_svg__b" width="1224" height="1224" x="-647" y="-232" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"><feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_103_1005" stdDeviation="200"></feGaussianBlur></filter></defs></svg>
);

const ModifyEZMLIcon = ({ className }: { className?: string }) => (
   <svg xmlns="http://www.w3.org/2000/svg" width="136" height="120" fill="none" className={className}><path fill="currentColor" d="M11.054 13.225a4.046 4.046 0 0 0 4.04-4.041 4.046 4.046 0 0 0-4.04-4.041 4.046 4.046 0 0 0-4.04 4.04 4.046 4.046 0 0 0 4.04 4.042m0-5.773c.955 0 1.732.777 1.732 1.732s-.777 1.731-1.732 1.731a1.734 1.734 0 0 1-1.732-1.731c0-.955.777-1.732 1.732-1.732M23.625 13.225a4.046 4.046 0 0 0 4.041-4.041 4.046 4.046 0 0 0-4.04-4.041 4.046 4.046 0 0 0-4.042 4.04 4.046 4.046 0 0 0 4.041 4.042m0-5.773c.955 0 1.732.777 1.732 1.732s-.777 1.731-1.732 1.731a1.734 1.734 0 0 1-1.732-1.731c0-.955.777-1.732 1.732-1.732M35.299 13.225a4.046 4.046 0 0 0 4.04-4.041 4.046 4.046 0 0 0-4.04-4.041 4.046 4.046 0 0 0-4.041 4.04 4.046 4.046 0 0 0 4.04 4.042m0-5.773c.955 0 1.732.777 1.732 1.732s-.777 1.731-1.732 1.731a1.734 1.734 0 0 1-1.732-1.731c0-.955.777-1.732 1.732-1.732"></path><path fill="currentColor" d="M118.597 0H1.714C.854 0 .156.698.156 1.558v116.884c0 .86.698 1.558 1.558 1.558h116.883c.861 0 1.559-.698 1.559-1.558V1.558c0-.86-.698-1.558-1.559-1.558m-1.558 116.883H3.273V18.701h113.766zm0-101.299H3.273V3.117h113.766z"></path><path fill="currentColor" d="M28.987 108.312c7.305 0 13.247-5.943 13.247-13.247 0-6.776-5.117-12.372-11.688-13.147v-8.671h28.051v8.671c-6.57.775-11.688 6.37-11.688 13.147 0 7.304 5.943 13.247 13.247 13.247s13.247-5.943 13.247-13.247c0-6.776-5.117-12.372-11.689-13.147v-8.671h28.052v8.671c-6.571.775-11.688 6.37-11.688 13.147 0 7.304 5.942 13.247 13.247 13.247s13.247-5.943 13.247-13.247c0-6.776-5.117-12.372-11.689-13.147v-10.23c0-.86-.698-1.558-1.558-1.558h-29.61V53.666c6.57-.775 11.688-6.37 11.688-13.146 0-7.305-5.943-13.247-13.247-13.247S46.909 33.215 46.909 40.52c0 6.776 5.117 12.371 11.688 13.146V70.13h-29.61c-.86 0-1.558.698-1.558 1.558v10.23c-6.572.775-11.689 6.37-11.689 13.147 0 7.304 5.943 13.247 13.247 13.247m72.468-13.247c0 5.585-4.545 10.13-10.13 10.13s-10.13-4.545-10.13-10.13 4.544-10.13 10.13-10.13c5.585 0 10.13 4.544 10.13 10.13M50.026 40.52c0-5.586 4.544-10.13 10.13-10.13 5.585 0 10.13 4.544 10.13 10.13 0 5.585-4.545 10.13-10.13 10.13s-10.13-4.545-10.13-10.13m10.13 44.415c5.585 0 10.13 4.544 10.13 10.13 0 5.585-4.545 10.13-10.13 10.13s-10.13-4.545-10.13-10.13 4.544-10.13 10.13-10.13m-31.169 0c5.586 0 10.13 4.544 10.13 10.13 0 5.585-4.544 10.13-10.13 10.13-5.585 0-10.13-4.545-10.13-10.13s4.545-10.13 10.13-10.13"></path><path fill="currentColor" stroke="#fff" strokeWidth="4" d="m130.311 101.708-.018.018-.018.017a2.8 2.8 0 0 1-1.931.776 2.8 2.8 0 0 1-1.931-.776l-.019-.017-.018-.018-4.032-4.033-2.03 2.03-.015.015-.015.015a2.79 2.79 0 0 1-2.478.727 2.76 2.76 0 0 1-2.03-1.679l-7.533-18.233a2.78 2.78 0 0 1 .569-3.013l.025-.025.025-.025a2.78 2.78 0 0 1 3.013-.568l18.231 7.533a2.76 2.76 0 0 1 1.679 2.03 2.79 2.79 0 0 1-.727 2.478l-.015.015-.015.015-2.03 2.03 4.033 4.033a2.785 2.785 0 0 1 .017 3.917l-.008.01-.009.008z"></path></svg>
);

const RunEZMLIcon = ({ className }: { className?: string }) => (
   <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" fill="currentColor" className={className}><path stroke="#fff" strokeWidth="0.5" d="M102.001 65.86v.001l8.95 8.963.426.426H58.199a2.25 2.25 0 1 0 0 4.5h53.179l-.427.427-8.95 8.95a2.255 2.255 0 0 0-.481 2.45 2.25 2.25 0 0 0 2.079 1.386 2.25 2.25 0 0 0 1.586-.652l13.212-13.225a2.25 2.25 0 0 0 0-3.172l-13.212-13.237zm0 0a2.253 2.253 0 0 1 1.592-3.842c.597 0 1.169.237 1.592.659z"></path><path stroke="#fff" strokeWidth="0.5" d="M85.699 115.25h.25v-21.5a2.25 2.25 0 1 1 4.5 0v23.75a2.25 2.25 0 0 1-2.25 2.25h-85a2.25 2.25 0 0 1-2.25-2.25V2.5A2.25 2.25 0 0 1 3.199.25h60a2.25 2.25 0 0 1 1.585.664l25 25h.001c.423.42.662.991.664 1.587V61.25a2.25 2.25 0 0 1-4.5 0V28.434l-.073-.073L62.338 4.823l-.073-.073H5.449v110.5h80.25Z"></path><path stroke="#fff" strokeWidth="0.5" d="M45.699 45.25h.25v-20.5h-20.5v20.5h20.25Zm4.091-24.341c.422.422.659.994.659 1.591v25a2.25 2.25 0 0 1-2.25 2.25h-25a2.25 2.25 0 0 1-2.25-2.25v-25a2.25 2.25 0 0 1 2.25-2.25h25a2.25 2.25 0 0 1 1.591.659ZM45.699 95.25h.25v-20.5h-20.5v20.5h20.25Zm-22.5-25h25a2.25 2.25 0 0 1 2.25 2.25v25a2.25 2.25 0 0 1-2.25 2.25h-25a2.25 2.25 0 0 1-2.25-2.25v-25a2.25 2.25 0 0 1 2.25-2.25ZM58.199 25.25h10a2.25 2.25 0 0 1 0 4.5h-10a2.25 2.25 0 1 1 0-4.5ZM69.79 94.091a2.25 2.25 0 0 1-1.591.659h-10a2.25 2.25 0 1 1 0-4.5h10a2.25 2.25 0 0 1 1.591 3.841ZM58.199 40.25h10a2.25 2.25 0 0 1 0 4.5h-10a2.25 2.25 0 1 1 0-4.5Z"></path></svg>
);

const Dashboard = () => {
    const router = useRouter();

    const [hoveredCard, setHoveredCard] = useState<number | null>(0);

    const navigateToPage = (navigateTo: string) => {
        router.push(navigateTo);
    }

    const handleCardHover = (id: number) => {
        setHoveredCard(id);
    }

    const handleCardLeave = () => {
        setHoveredCard(0);
    }


    const getIconClasses = useCallback((cardId: number) => {
        return hoveredCard === null
            ? "text-green-300 transition-all duration-1000"
            : hoveredCard === cardId
                ? `transition-all duration-1000`
                : "text-slate-400 transition-all duration-1000";
    }, [hoveredCard]);

    const dashboardOptions = useMemo(
        () => [
            {
                id: 1,
                header: "Design a New Flow",
                description:
                    "Kickstart your data analytics journey by designing a bespoke flow. Utilize our wizard-driven interface to easily craft a workflow that meets your unique requirements, leveraging powerful AI tools to uncover insights and drive decisions.",
                buttonLabel: "Start new design",
                buttonHoveredColor: "bg-indigo-700 text-indigo-200",
                aiHelperIconColor: "text-indigo-400",
                backgroundGredient: "before:bg-radial-gradient-indigo after:bg-radial-gradient-indigo",
                icon: <DesignEZMLIcon className={`${getIconClasses(1)} ${hoveredCard === 1 ? "text-indigo-400" : ""}`} />,
                navigateTo: "/senna/mlflow/new",
                hasNewFlows: false
            },
            {
                id: 2,
                header: "Modify or Run an Existing Flow",
                description:
                    "Refine your existing workflows to boost performance and adapt to new business needs. Adjust parameters, add data sources, or update models to stay on top of industry trends and enhance decision-making accuracy.",
                buttonLabel: "Start modifying",
                buttonHoveredColor: "bg-amber-700 text-amber-200",
                aiHelperIconColor: "text-amber-400",
                backgroundGredient: "before:bg-radial-gradient-amber after:bg-radial-gradient-amber",
                icon: <ModifyEZMLIcon className={`${getIconClasses(2)} ${hoveredCard === 2 ? "text-amber-400" : ""}`} />,
                navigateTo: "/senna/mlflow",
                hasNewFlows: false,
            },
            {
                id: 3,
                header: "Open Existing Datasets",
                description:
                    "Explore and manage your existing datasets effortlessly. Access, review, and analyze your data to ensure it is ready for processing and insights generation. Leverage our intuitive interface to navigate through your data assets.",
                buttonLabel: "Open datasets",
                buttonHoveredColor: "bg-green-700 text-green-200",
                aiHelperIconColor: "text-green-400",
                backgroundGredient: "before:bg-radial-gradient-green after:bg-radial-gradient-green",
                icon: <RunEZMLIcon className={`${getIconClasses(3)} ${hoveredCard === 3 ? "text-green-400" : ""}`} />,
                navigateTo: "/senna/scenarios",
                hasNewFlows: false,
            },
        ],
        [getIconClasses, hoveredCard]
    );

    const currentHoveredCard = useMemo(() => {
        if (hoveredCard === null) return null;
        return dashboardOptions.find(({ id }) => id === hoveredCard) || null;
    }, [dashboardOptions, hoveredCard]);

    return (
        <FlowsLayout displayOnlyFooter hoveredCard={hoveredCard} currentHoveredCard={currentHoveredCard}>
            <div className="dataset">
                <div className="datastep"></div>
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1144px]">
                    <div className="columns-1">
                        <div className="mb-14">
                            <p className="text-macazan-gray text-slate-900 font-bold text-5xl font-nunito mb-4 mt-14">Dashboard</p>
                            <h3 className="text-slate-600 text-2xl font-nunito font-semibold">Select your starting option and unleash AI power</h3>
                            {/* <GoogleBard /> */}
                        </div>
                    </div>
                </div>
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1144px] gap-4" >
                    <div className="lg:columns-3 md:columns-1 sm:columns-1">
                        {dashboardOptions.map((option) => {
                            const isCurrentHoveredCard = hoveredCard === option.id;
                            const unHoveredTextColor = (hoveredCard === option.id || hoveredCard === null) ? "text-slate-900 " : "text-slate-400";
                            const hoveredButtonColor = hoveredCard === null ? "bg-slate-400 text-slate-200" : isCurrentHoveredCard ? option.buttonHoveredColor : "bg-slate-400 text-slate-200";
                            return (
                                <div
                                    key={option.id}
                                    onMouseEnter={() => handleCardHover(option.id)}
                                    onMouseLeave={handleCardLeave}
                                    className="relative bg-white"
                                >
                                    <div className="transition-all duration-1000 lg:mb-0 md:mb-4 border border-slate-200 importBox rounded-md bg-color-white py-9 px-9 text-center min-h-[380px] flex items-center justify-between flex-col relative">
                                        {option.hasNewFlows && (
                                            <div className="absolute top-1 right-1 w-4 h-4 px-1 py-1 bg-rose-500 rounded-full z-10"> </div>
                                        )}
                                        <div className="importBoxSVG h-32 transition-all duration-1000">
                                            {option.icon}
                                        </div>
                                        <div className="importBoxlabel">
                                            <h5 className={`transition duration-1000 pb-2 mt-8 font-nunito ${unHoveredTextColor} font-bold text-xl tracking-tighter`}>{option.header}</h5>
                                            <p className={`${unHoveredTextColor} text-sm font-nunito font-normal`}>{option.description}</p>
                                        </div>
                                        <div className="startimportButton w-full">
                                            <button
                                                onClick={() => navigateToPage(option.navigateTo)}
                                                className={`duration-1000 py-2 px-4 mt-6 w-fit mx-auto ${hoveredButtonColor} text-sm h-12 rounded-md font-semibold font-nunito cursor-pointer`}
                                            >
                                                {option.buttonLabel}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
                <div className="max-w-[714px] mx-auto mt-16">
                    <span className="text-slate-400 font-nunito font-semibold text-xs"><span className="text-slate-600">Copyright © 2024 KAINAM.</span> All Rights Reserved. Unauthorized reproduction, distribution, or transmission of this content, whether by electronic means or otherwise, is strictly prohibited without prior written consent.
                        For inquiries, contact us at <a href="mailto:admin@kainam.ai">admin@kainam.ai</a></span>
                </div>
            </div >
        </FlowsLayout>
    );
};


export default Dashboard;
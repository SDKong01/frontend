import { ReactNode } from "react";
import Head from "next/head";
// import LoadingCircle from "@/components/ui/LoadingCircle";
// import NoAccessErrorPage from "@/components/errors/NoAccessErrorPage";
// import { useDataset } from "../../contexts";
// import GoogleBard from "../common/GoogleBard";
// import { useSession } from "next-auth/react";

// Define types for the component props
interface DashboardOption {
  id: number;
  header: string;
  description: string;
  buttonLabel: string;
  buttonHoveredColor: string;
  aiHelperIconColor: string;
  backgroundGredient: string;
  icon: ReactNode;
  navigateTo: string;
  hasNewFlows: boolean;
}

interface FlowsLayoutProps {
  displayOnlyFooter?: boolean;
  children: ReactNode;
  hoveredCard?: number | null;
  currentHoveredCard?: DashboardOption | null;
}

const FlowsLayout: React.FC<FlowsLayoutProps> = ({ children, currentHoveredCard = null }) => {

//   const { status } = useSession();
  // const { title } = useDataset();
  const title = null;

  // const googleBardIconColor = useMemo(() => currentHoveredCard ? currentHoveredCard?.aiHelperIconColor : "text-green-400", [currentHoveredCard]);

//   if (status === "loading") {
//     return (
//       <div className="flex justify-center items-center h-full">
//         <LoadingCircle color="#4ade80" />
//       </div>
//     );
//   }
//   if (status === "unauthenticated") {
//     return <NoAccessErrorPage />;
//   }

  return (
    <>
      <Head>
        <title>{title ? `Flow | ${title}` : "Flow"}</title>
      </Head>
      <div className="min-h-full h-full bg-slate-100">
        <div className="flex flex-col w-full bg-gray-100 transition-colors">
          {/* <Navbar /> */}
          {/* <GoogleBard googleBardIconColor={googleBardIconColor} /> */}
          <main className="relative z-10">
            {/* gray */}
            <div className={`transition-all duration-1000 -z-30 ${currentHoveredCard === null ? 'opacity-20' : 'opacity-0'}`}>
              <div className="h-[424px] absolute transition-colors w-[424px] top-0 right-0 bg-slate-400 rounded-full blur-[200px] "></div>
              <div className="h-[424px] w-[424px] absolute bottom-0 left-0 rounded-full  blur-[200px] bg-slate-400"></div>
            </div>
            {/* greeen */}
            {/* <div className={`transition-all duration-1000 -z-30 ${currentHoveredCard === null ? 'opacity-1' : 'opacity-0'}`} >
              <div className="h-[424px] absolute transition-colors w-[424px] top-0 right-0 bg-green-100 rounded-full blur-[200px] "></div>
              <div className="h-[424px] w-[424px] absolute bottom-0 left-0 rounded-full  blur-[200px] bg-green-100"></div>
            </div> */}
            <div className={`transition-all duration-1000 -z-30 ${currentHoveredCard?.id === 3 ? 'opacity-100' : 'opacity-0'}`} >
              <div className="h-[424px] absolute transition-colors w-[424px] top-0 right-0 bg-green-300 rounded-full blur-[200px] "></div>
              <div className="h-[424px] w-[424px] absolute bottom-0 left-0 rounded-full  blur-[200px] bg-green-300"></div>
            </div>
            <div className={`transition-all duration-1000 -z-30 ${currentHoveredCard?.id === 2 ? 'opacity-100' : 'opacity-0'}`} >
              <div className="h-[424px] absolute transition-colors w-[424px] top-0 right-0 bg-yellow-100 rounded-full blur-[200px] "></div>
              <div className="h-[424px] w-[424px] absolute bottom-0 left-0 rounded-full  blur-[200px] bg-yellow-100"></div>
            </div>
            <div className={`transition-all duration-1000 -z-30 ${currentHoveredCard?.id === 1 ? 'opacity-100' : 'opacity-0'}`} >
              <div className="h-[424px] absolute transition-colors w-[424px] top-0 right-0 bg-indigo-300 rounded-full blur-[200px] "></div>
              <div className="h-[424px] w-[424px] absolute bottom-0 left-0 rounded-full  blur-[200px] bg-indigo-300"></div>
            </div>
            <div className="min-h-screen h-full mx-6 transition-colors z-40">
              <div className="px-4 py-4 sm:px-0 pt-0 relative z-10">
                <div>{children}</div>
              </div>
            </div>
          </main>
          <div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FlowsLayout;

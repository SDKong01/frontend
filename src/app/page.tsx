"use client";
import { BigFeatureBox, SmallFeatureBox } from "@/components/composed/homeComponents/FeatureBox";
import { TinyProductBox } from "@/components/composed/homeComponents/ProductBox";
import GreenBackground from "@/components/layouts/GreenBackground";
import { useAuth } from '@/contexts/auth';
import { ZapIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";


interface secondaryBoxProps {
  title: string;
  description: string;
  buttonText: string;
  iconChild: React.ReactNode;
  onClick: () => void;
  isActive: boolean;
}

const SecondaryBox = ({
  title,
  description,
  buttonText,
  iconChild,
  onClick,
  isActive
}: secondaryBoxProps) => {
  return (
    <div
      className={`bg-gray-200 border-2 border-slate-200 p-10 rounded-md flex flex-col justify-between h-full z-10 transition-all duration-200 ${isActive
        ? 'cursor-pointer hover:shadow-lg hover:border-slate-300 hover:-translate-y-1'
        : ''
        }`}
      onClick={onClick}
    >
      <div className="flex flex-row flex-1 w-full justify-between">
        <div className={`text-lg font-bold w-4/5 ${isActive ? '' : 'text-gray-400'}`}>{title}</div>
        <div className={`w-1/5 ${isActive ? '' : 'text-gray-400'}`}>{iconChild}</div>
      </div>
      <p className={`text-justify mt-6 flex-1 ${isActive ? 'text-black' : 'text-gray-400'}`}>{description}</p>
      {isActive && (
        <button
          onClick={onClick}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          {buttonText}
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const { realmAccess } = useAuth();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasProductAccess = useMemo(() => {
    return (product: string) => {
      if (!realmAccess) return false;
      const roles = realmAccess.roles || [];
      return roles.includes(`${product}-user`) || roles.includes(`${product}-admin`);
    };
  }, [realmAccess]);

  const handleClickBox = (product: string) => {
    if (hasProductAccess(product)) {
      setSelectedProduct(product);
    } else {
      console.log(`No access to ${product}`);
    }
    
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setSelectedProduct(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const mapDescription = (product: string) => {
    switch (product) {
      case "SENNA":
        return "Empowers users to perform advanced predictive modeling without requiring coding expertise or data science training.";
      case "KIMBALL":
        return "Empowers users to perform advanced data integration and modeling tasks, without needing to be a professional data engineer.";
      case "MONZA":
        return "MONZA transforms relational OLAP (Online Analytical Processing) massive databases into multidimensional cube structures, optimized for user workflows.";
      case "mirador":
        return "Coming soon!";
      default:
        return "Explore our products to enhance your data solutions with cutting-edge technology and best practices.";
    }
  };

  const senna_url = process.env.NEXT_PUBLIC_SENNA_URL || "https://senna-uat.kainam.app";
  const kimball_url = process.env.NEXT_PUBLIC_KIMBALL_REDIRECT_URL || "/kimball/dashboard";

  const mainBoxes = useMemo(() => {
    switch (selectedProduct) {
      case "SENNA":
        return (
          <div className="grid grid-cols-2 gap-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <TinyProductBox
                productName="SENNA"
                description={mapDescription("SENNA")}
                onClick={() => router.push(senna_url)}
                isActive={hasProductAccess("senna")}
              />
              <BigFeatureBox
                title="SENNA Home v1"
                description="Build a predictive model with our step-by-step ML Flow."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push(senna_url)}
                isActive={true}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SmallFeatureBox
                title="Create New ML Flow v2"
                description="Build a predictive model with our step-by-step ML Flow."
                iconChild={<span className="items-center px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm font-semibold">
                  Beta
                </span>
                }
                onClick={() => router.push("/senna/mlflow/new/")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Analysis insight"
                description="Create and customize reports to visualize your data insights effectively."
                iconChild={<span className="items-center px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm font-semibold">
                  Beta
                </span>
                }
                onClick={() => router.push("/senna/report/")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Existing ML Flows"
                description="Run or modify your existing ML Flows."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push("/senna/mlflow/")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Scenario's laboratory"
                description="Explore and create various scenarios to optimize your strategies."
                iconChild={<ZapIcon className="text-gray-400" />}
                onClick={() => console.log("Clicked Run ML Flow")}
                isActive={false}
              />

            </div>
          </div>
        );
      case "KIMBALL":
        return (
          <div className="grid grid-cols-2 gap-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <TinyProductBox
                productName="KIMBALL"
                description={mapDescription("KIMBALL")}
                onClick={() => router.push(kimball_url)}
                isActive={hasProductAccess("kimball")}
              />
              <BigFeatureBox
                title="KIMBALL Home v2"
                description="Create a new data pipeline."
                iconChild={<span className="items-center px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm font-semibold max-h-8">
                  Beta
                </span>}
                onClick={() => router.push(kimball_url)}
                isActive={true}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SmallFeatureBox
                title="KIMBALL v1"
                description="Create a new data pipeline."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push("/kimball_legacy")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Existing Data Pipelines"
                description="Run or modify your existing data pipelines."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push(kimball_url)}
                isActive={true}
              />
              <SmallFeatureBox
                title="Create New Data Pipeline"
                description="Create a new data pipeline to prepare your data for analysis."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push("/kimball/pipeline/new/")}
                isActive={true}
              />

              <SmallFeatureBox
                title="Explore data models"
                description="Analyze and visualize your data models to ensure accuracy and efficiency."
                iconChild={<ZapIcon className="text-gray-400" />}
                onClick={() => { }}
                isActive={false}
              />
            </div>
          </div>
        );
      case "MONZA":
        return (
          <div className="grid grid-cols-2 gap-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <TinyProductBox
                productName="MONZA"
                description={mapDescription("MONZA")}
                onClick={() => router.push("/monza/cube-designer")}
                isActive={hasProductAccess("monza")}
              />
              <BigFeatureBox
                title="MONZA Home"
                description="Explore cube structures and optimize your data workflows."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push("/monza/cube-designer")}
                isActive={true}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SmallFeatureBox
                title="Create New Cube"
                description="Create a new data cube to enhance data analysis."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push("/monza/cube-designer/")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Report Studio"
                description="Access the report studio to generate and customize reports."
                iconChild={<ZapIcon className="text-green-500" />}
                onClick={() => router.push("/monza/report-studio/")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Report Catalog"
                description="Explore existing reports and dashboards in the catalog."
                iconChild={<ZapIcon className="text-green-400" />}
                onClick={() => router.push("/monza/report-catalog/")}
                isActive={true}
              />
              <SmallFeatureBox
                title="Explore K-Tables"
                description="Explore and manage your K-Tables for optimized data storage."
                iconChild={<ZapIcon className="text-gray-400" />}
                onClick={() => router.push("/monza/katalog/")}
                isActive={false}
              />

            </div>
          </div>
        );
        default:
        return (
          <div className="grid grid-cols-4 gap-4">
            <div>
              <TinyProductBox
                productName="KIMBALL"
                description={mapDescription("KIMBALL")}
                onClick={() => router.push(kimball_url)}
                isActive={hasProductAccess("kimball")}
              />
            </div>
            <div>
              <TinyProductBox
                productName="MONZA"
                description={mapDescription("MONZA")}
                onClick={() => router.push("/monza/cube-designer")}
                isActive={hasProductAccess("monza")}
              />
            </div>
            <div>
              <TinyProductBox
                productName="SENNA"
                description={mapDescription("SENNA")}
                onClick={() => router.push(senna_url)}
                isActive={hasProductAccess("senna")}
              />
            </div>
            <div>
              <TinyProductBox
                productName="mirador"
                description={mapDescription("mirador")}
                onClick={() => router.push("/")}
                isActive={true}
              />
            </div>
          </div>);
    }
  }, [selectedProduct, router]);

  return (
    <GreenBackground>
    <div className="flex flex-col justify-between py-10 px-24">
      <div>
        <h1 className="text-5xl font-medium">Welcome to Kainam</h1>
        <h3 className="text-3xl mt-5"><b>Velocity to Value,</b> Unlocking data-driven insights through human and AI-Native collaboration.</h3>
      </div>
      <div className="py-5" ref={containerRef}>
        {mainBoxes}
      </div>
      <div className="grid grid-cols-3 gap-4 mt-10">
        <div>
          <SecondaryBox
            title="Documentation"
            description="Explore resources, guides, and case studies to maximize the power of SENNA and KIMBALL for your data solutions."
            buttonText="Learn More"
            iconChild={<ZapIcon className="text-gray-400" />}
            onClick={() => { }}
            isActive={false}
          />
        </div>
        <div>
          <SecondaryBox
            title="IAM Role Management"
            description="Easily manage roles and permissions for your team. Control who can access and modify data with SENNA and KIMBALL, ensuring secure and efficient collaboration."
            buttonText="Manage Roles"
            iconChild={<ZapIcon className="text-gray-400" />}
            onClick={() => { }}
            isActive={false}
          />
        </div>
        <div>
          <SecondaryBox
            title="What's New"
            description="Stay updated with the latest features and improvements for SENNA and KIMBALL. Discover how these new updates enhance your data operations."
            buttonText="View Updates"
            iconChild={<ZapIcon className="text-gray-400" />}
            onClick={() => { }}
            isActive={false}
          />
        </div>
      </div>
    </div >
    </GreenBackground>
  );
}

import Image from "next/image";
import { JSX } from "react";

const MinioURL = "/icons/datasources/minioIcon.svg";
const GCPStorageURL = "/icons/datasources/GCPStorage.svg";
const azureStorageURL = "/icons/datasources/azureBlob.svg";
const awsS3URL = "/icons/datasources/AWSs3.svg";
const pythonUrl = "/icons/datasources/pythonIcon.svg";
const GPCSQLURL = "/icons/datasources/GPCSQL.svg";
const GCPQueryURL = "/icons/datasources/GCPQuery.svg";
const FactoryURL = "/icons/datasources/Factory.svg";
const RedshiftURL = "/icons/datasources/Redshift.svg";
const AdaptiveURL = "/icons/datasources/Adaptive.svg";
const AnalyticsURL = "/icons/datasources/Analytics.svg";
const AnaplanURL = "/icons/datasources/Anaplan.svg";
const BoardURL = "/icons/datasources/Board.svg";
const OneStreamURL = "/icons/datasources/OneStream.svg";
const OracleURL = "/icons/datasources/Oracle.svg";
const SAPURL = "/icons/datasources/SAP.svg";
const TagetikURL = "/icons/datasources/Tagetik.svg";
const MongoDBURL = "/icons/datasources/MongoDB.svg";
const PostgreSQLURL = "/icons/datasources/PostgreSQL.svg";

interface iDataSource {
  image: JSX.Element;
  text: string;
  id: string;
}

type iDataSources = {
  [key: string]: iDataSource;
};

export const dataSources: iDataSources = {
  mongodb: {
    image: <Image src={MongoDBURL} alt="MongoDB" className="h-12" width={60} height={60} />,
    text: "MongoDB",
    id: "mongodb",
  },
  postgres: {
    image: <Image src={PostgreSQLURL} alt="PostgreSQL" className="h-12" width={60} height={60} />,
    text: "PostgreSQL",
    id: "postgres",
  },
  oracle: {
    image: <Image src={OracleURL} alt="Oracle" className="h-12" width={60} height={60} />,
    text: "Oracle",
    id: "oracle",
  },
  onestream: {
    image: <Image src={OneStreamURL} alt="OneStream" className="h-12" width={60} height={60} />,
    text: "OneStream",
    id: "onestream",
  },
  redis: {
    image: <Image src={OneStreamURL} alt="Redis" className="h-12" width={60} height={60} />,
    text: "Redis",
    id: "redis",
  },
  clickhouse: {
    image: <Image src={OneStreamURL} alt="ClickHouse" className="h-12" width={60} height={60} />,
    text: "ClickHouse",
    id: "clickhouse",
  },
  gcpCloudSql: {
    image: <Image src={GPCSQLURL} alt="GCP Cloud SQL" className="h-12" width={60} height={60} />,
    text: "GCP Cloud SQL",
    id: "gcpCloudSql",
  },
  gcpBigQuery: {
    image: <Image src={GCPQueryURL} alt="GCP Big Query" className="h-12" width={60} height={60} />,
    text: "GCP Big Query",
    id: "gcpBigQuery",
  },
  azureDataFactory: {
    image: <Image src={FactoryURL} alt="Azure Data Factory" className="h-12" width={60} height={60} />,
    text: "Azure Data Factory",
    id: "azureDataFactory",
  },
  awsRedShift: {
    image: <Image src={RedshiftURL} alt="AWS RedShift" className="h-12" width={60} height={60} />,
    text: "AWS RedShift",
    id: "awsRedShift",
  },
  oracleFusionCloudEpm: {
    image: <Image src={OracleURL} alt="Oracle Fusion Cloud EPM" className="h-12" width={60} height={60} />,
    text: "Oracle Fusion Cloud EPM",
    id: "oracleFusionCloudEpm",
  },
  workdayAdaptivePlanning: {
    image: <Image src={AdaptiveURL} alt="Workday Adaptive Planning" className="h-12" width={60} height={60} />,
    text: "Workday Adaptive Planning",
    id: "workdayAdaptivePlanning",
  },
  anaplan: {
    image: <Image src={AnaplanURL} alt="Anaplan" className="h-12" width={60} height={60} />,
    text: "Anaplan",
    id: "anaplan",
  },
  board: {
    image: <Image src={BoardURL} alt="Board" className="h-12" width={60} height={60} />,
    text: "Board",
    id: "board",
  },
  sapAnalyticsCloud: {
    image: <Image src={SAPURL} alt="SAP Analytics Cloud" className="h-12" width={60} height={60} />,
    text: "SAP Analytics Cloud",
    id: "sapAnalyticsCloud",
  },
  ibmPlanningAnalytics: {
    image: <Image src={AnalyticsURL} alt="IBM Planning Analytics" className="h-12" width={60} height={60} />,
    text: "IBM Planning Analytics",
    id: "ibmPlanningAnalytics",
  },
  cchTagetikCpm: {
    image: <Image src={TagetikURL} alt="CCH Tagetik CPM" className="h-12" width={60} height={60} />,
    text: "CCH Tagetik CPM",
    id: "cchTagetikCpm",
  },
  s3: {
    image: <Image src={awsS3URL} alt="S3" className="h-12" width={60} height={60} />,
    text: "AWS S3",
    id: "s3",
  },
  azureBlob: {
    image: <Image src={azureStorageURL} alt="Azure Blob" className="h-15" width={60} height={60} />,
    text: "Azure Blob Storage",
    id: "azureBlob",
  },
  gcpStorage: {
    image: <Image src={GCPStorageURL} alt="GCP Storage" className="h-15" width={60} height={60} />,
    text: "GCP Storage",
    id: "gcpStorage",
  },
  minio: {
    image: <Image src={MinioURL} alt="MinIO" className="h-14" width={60} height={60} />,
    text: "MinIO",
    id: "minio",
  },
  python: {
    image: <Image src={pythonUrl} alt="Python" className="h-14" width={60} height={60} />,
    text: "Python",
    id: "python",
  }
};

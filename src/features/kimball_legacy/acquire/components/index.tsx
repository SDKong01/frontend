import React, { useState, useEffect, ChangeEvent, DragEvent, useLayoutEffect, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { createPipeline } from "@/services/kimball_legacy/pipeline";
import { useToast } from "@/hooks";
import { usePipelineContext } from "@/contexts/dataPipeline";
import StepProvider from "@/components/layouts/FooterNextBackButtons";
import NewConnDialog from "../dialogs/newConnDialog";
import MinioExplorer from "./MinioExplorer";
import { useConnContext } from "../contexts/newConnContext";
import { listConnectorService, deleteConnectorService } from "@/services/kimball_legacy/connector";
import MongoExplorer from "./MongoExplorer";
import S3Explorer from "@/features/kimball_legacy/acquire/components/S3Explorer";
import DeleteConnDialog from "../dialogs/deleteConn";
import { ArrowLeftFromLineIcon } from "lucide-react";
import { ArrowRightFromLineIcon } from "lucide-react";
import { SquarePlusIcon } from "lucide-react";
import { SquareGanttChart } from "lucide-react";
import LoadingCircle from "@/components/ui/LoadingCircle";

interface iConnStablished {
    name: string;
    resume: string;
}

interface iConn {
    id: string;
    connection_name: string;
    data_source: string;
    summary: string;
}

interface iAcquireContract {
    id: string;
    connection_name: string;
    query_details: string;
    params: Record<string, any>;
    type: string;
}

const Acquire: React.FC = () => {
    const router = useRouter();
    const { toast } = useToast();
    const { setStep, existingConns, setExistingConns } = useConnContext();
    const { updatePipeline } = usePipelineContext();
    const [acquireContracts, setAcquireContracts] = useState<iAcquireContract[]>([]);
    const [isConnDialogOpen, setIsConnDialogOpen] = useState<boolean>(false);
    const [isDeleteConnDialogOpen, setIsDeleteConnDialogOpen] = useState<boolean>(false);
    const [selectedConn, setSelectedConn] = useState<iConn>({} as iConn);
    const [isSideBarOpen, setIsSideBarOpen] = useState<boolean>(true);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
        listConnectorService().then((response: { items: any[]; }) => {
            const conns = response.items.map((item) => ({
                id: item.id,
                connection_name: item.name,
                data_source: item.client,
                summary: item.summary || "",
            }));
            setExistingConns(conns);
        }).catch((error: any) => {
            console.error("Error fetching connectors:", error);
            toast({
                title: "Error fetching connectors",
                type: "error",
            });
        });
    }, [setExistingConns, toast]);

    const onCloseDialog = (dataSource: string | null = null) => {
        if (dataSource === "python") {
            const newContracts = [
                {
                    id: uuidv4(),
                    connection_name: "Custom Python Code",
                    query_details: "",
                    params: {"step_id": "custom_python_code", "script": "print('Hello from custom code!')"},
                    type: "acquire:custom_python",
                }
            ];
            
            setAcquireContracts(newContracts);
            setIsConnDialogOpen(false);
            setStep(0);
            
            setTimeout(() => {
                handleNextStepWithContracts(newContracts);
            }, 0);
            return;
        }
        setIsConnDialogOpen(false);
        setStep(0);
    };

    const handleNextStepWithContracts = (contracts: iAcquireContract[]) => {
        console.log("handleNextStep called with contracts:", contracts);
        let steps_id = 1;
        const stepsParsed = contracts.map((contract) => ({
            id: steps_id++,
            params: contract.params,
            type: contract.type,
        }));
        
        const id = uuidv4();
        const newPipeline = {
            id,
            name: `New Pipeline ${new Date().toLocaleDateString()}`,
            steps: stepsParsed,
            config: {},
            metadata: {},
            version: 1,
        };

        setIsLoading(true);
        createPipeline(newPipeline).then(async (response) => {
            updatePipeline(response);
            toast({
                title: "Pipeline created successfully",
                type: "success",
            });
            setIsLoading(false);
            router.push(`/kimball/pipeline/${id}`);
        }).catch((error) => {
            console.error("Error creating pipeline:", error);
            toast({
                title: "Error creating pipeline",
                type: "error",
            });
            setIsLoading(false);
        });
    };

    const handleNextStep = () => {
        handleNextStepWithContracts(acquireContracts);
    }

    const handleRemoveConn = (name: string) => {
        setAcquireContracts((prev) => prev.filter((contract) => contract.connection_name !== name));
        toast({
            title: `Data contract removed successfully`,
            type: "success",
        });
    };

    const handleDeleteConn = (id: string) => {
        deleteConnectorService(id).then(() => {
            setExistingConns((prevConns) => prevConns.filter((conn) => conn.id !== id));
            toast({
                title: `Connection deleted successfully`,
                type: "success",
            });
            if (selectedConn.id === id) {
                setSelectedConn({} as iConn);
            }
        }).catch((error: any) => {
            console.error("Error deleting connector:", error);
            toast({
                title: "Error deleting connector",
                type: "error",
            });
        });
    }

    

    const dynamicExplorer = useMemo(() => {
        switch (selectedConn.data_source) {
            case "minio":
                return <MinioExplorer conn_id={selectedConn.id} setAcquireContracts={setAcquireContracts} connection_name={selectedConn.connection_name} />;
            case "mongodb":
                return <MongoExplorer conn_id={selectedConn.id} setAcquireContracts={setAcquireContracts} connection_name={selectedConn.connection_name} />;
            case "s3":
                return <S3Explorer conn_id={selectedConn.id} setAcquireContracts={setAcquireContracts} connection_name={selectedConn.connection_name} />;
            default:
                return <div className="text-gray-500">Select a connection to explore</div>;
        }
    }, [selectedConn]);

    return (
        <>
            <NewConnDialog
                isOpen={isConnDialogOpen}
                onClose={(dataSource: string | null) => onCloseDialog(dataSource)}
            />
            <DeleteConnDialog
                isOpen={isDeleteConnDialogOpen}
                onClose={() => setIsDeleteConnDialogOpen(false)}
                handleDeleteConn={handleDeleteConn}
                connId={selectedConn.id}
                connName={selectedConn.connection_name}
            />
            {isLoading ? (
                <div className="flex flex-col mt-10 justify-center items-center h-full">
                    <LoadingCircle color="#4ade80" />
                    <p className="mt-2 font-semibold text-4xl font-nunito">Creating pipeline. Please wait...</p>
                </div>
            ) : (<div className="mt-10">
                <div className={`grid  h-min ${isSideBarOpen ? 'grid-cols-5 gap-4' : 'grid-cols-[repeat(17,minmax(0,1fr))] gap-3'}`}>
                    {/* Sidebar - Solo se renderiza cuando está abierto, o se colapsa cuando está cerrado */}
                    <div className={`border-r border-gray-200 pr-5 h-96 transition-all duration-300 ${isSideBarOpen ? 'col-span-1' : 'w-16'
                        }`}>
                        {isSideBarOpen ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold">Existing Connections</h3>
                                    <div
                                        className="cursor-pointer text-gray-500 hover:text-gray-800 transition-colors"
                                        onClick={() => setIsSideBarOpen(false)}
                                    >
                                        <ArrowLeftFromLineIcon size={20} />
                                    </div>
                                </div>

                                <div className="p-5 bg-gray-50 border border-gray-200 rounded-lg h-min">
                                    {existingConns.length > 0 && existingConns.map((conn, index) => (
                                        <div key={index}>
                                            <div
                                                key={index}
                                                className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 p-3 cursor-pointer transition-colors"
                                                onClick={() => setSelectedConn(conn)}
                                            >
                                                <div className="font-bold text-xl">{conn.connection_name}</div>
                                                <div className="text-sm text-gray-600">{conn.data_source}: {conn.summary}</div>
                                                <div className="flex items-end gap-2 mt-2 justify-end">
                                                    <button
                                                        onClick={() => { setSelectedConn(conn); setIsDeleteConnDialogOpen(true); }}
                                                        className="bg-rose-600 text-white rounded-md p-2 hover:bg-rose-700 transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>

                                        </div>
                                    ))}

                                    <div
                                        className="hover:bg-blue-200 border-gray-200 rounded-lg bg-blue-100 text-gray-800 mt-2 py-3 text-center cursor-pointer transition-colors"
                                        onClick={() => setIsConnDialogOpen(true)}
                                    >
                                        <span>Create new connection +</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center space-y-3 pt-2 w-min">
                                <div
                                    className="cursor-pointer text-gray-500 hover:text-gray-800 transition-colors p-2 rounded-lg hover:bg-gray-100"
                                    onClick={() => setIsSideBarOpen(true)}
                                >
                                    <ArrowRightFromLineIcon size={20} />
                                </div>

                                {/* Mini icons para las conexiones existentes */}
                                {existingConns.map((conn, index) => (
                                    <div
                                        key={index}
                                        className="cursor-pointer text-gray-500 hover:text-gray-800 transition-colors p-2 rounded-lg hover:bg-gray-100"
                                        onClick={() => setSelectedConn(conn)}
                                        title={conn.connection_name}
                                    >
                                        <SquareGanttChart size={20} />
                                    </div>
                                ))}

                                <div
                                    className="cursor-pointer text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-lg hover:bg-blue-50"
                                    onClick={() => setIsConnDialogOpen(true)}
                                    title="Create new connection"
                                >
                                    <SquarePlusIcon size={20} />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={`transition-all items-center duration-300 ${isSideBarOpen ? 'col-span-3' : 'col-span-12'
                        }`}>
                        {dynamicExplorer}
                    </div>

                    <div className={`${isSideBarOpen ? 'col-span-1' : 'col-span-4'
                        }`}>
                        <h3 className="text-lg font-semibold">Data Contracts</h3>
                        <ul className="p-5 space-y-4">
                            {acquireContracts.length > 0 ? (
                                acquireContracts.map((conn, index) => (
                                    <li key={index} className="text-slate-600 bg-white rounded-lg shadow-md p-5">
                                        <div className="font-semibold text-xl">{conn.connection_name}</div>
                                        <div className="mt-2 break-words max-w-full overflow-hidden">
                                            {conn.query_details}
                                        </div>
                                        <div className="flex items-end gap-2 mt-2 justify-end">
                                            <button
                                                onClick={() => handleRemoveConn(conn.connection_name)}
                                                className="bg-rose-600 text-white rounded-md p-2 hover:bg-rose-700 transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </li>
                                ))
                            ) : (
                                <li className="text-slate-400">No acquire contracts yet.</li>
                            )}
                        </ul>
                    </div>
                </div>
                <StepProvider onClickNext={handleNextStep} onClickBack={() => { }} />
            </div>)
            }

        </>
    );
};

export default Acquire;
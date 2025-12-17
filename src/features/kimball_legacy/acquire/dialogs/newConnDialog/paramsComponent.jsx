import { useEffect, useState, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/hooks";
import { DataSourcesParams } from "./dataSource.params";
import { useConnContext } from "../../contexts/newConnContext";
import { createConnector, tryConnector } from "@/services/kimball_legacy/connector";

const ConnParamsComponent = ({
    onClose = (dataSource) => { },
}) => {
    const { toast } = useToast();
    const { dataSource, setStep, existingConns, setExistingConns } = useConnContext();
    const [isMissingParam, setIsMissingParam] = useState(false);

    const fieldParams = useMemo(() => {
        if (DataSourcesParams[dataSource]) {
            return DataSourcesParams[dataSource];
        } else {
            onClose(dataSource);
            setIsMissingParam(true);
            return [];
        }
    }, [dataSource]);

    const [connParams, setConnParams] = useState({});

    // set default values
    useEffect(() => {
        if (
            DataSourcesParams[dataSource] &&
            DataSourcesParams[dataSource].length > 0 &&
            Object.keys(connParams).length === 0
        ) {
            setConnParams(
                DataSourcesParams[dataSource].reduce((acc, field) => {
                    acc[field.name] = field.defaultValue;
                    return acc;
                }, {})
            );
        }
    }, [dataSource, connParams]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setConnParams((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const onConnect = async () => {
        try {
            const connectorName = connParams.connection_name || `${dataSource}_connection`;
            const { connection_name, ...otherParams } = connParams;
            await tryConnector({
                id: uuidv4(),
                name: connection_name || connectorName,
                params: otherParams,
                client: dataSource
            });
            const response = await createConnector({
                id: uuidv4(),
                name: connection_name || connectorName,
                params: otherParams,
                client: dataSource
            });
            console.log(response)
            toast({
                title: "Connection success",
                type: "success",
            });
            setExistingConns([...existingConns, {
                id: response.id,
                connection_name: response.name || `${dataSource}_connection`,
                data_source: response.client || dataSource,
                summary: response.summary || ""
            }]);
            onClose();
        } catch (error) {
            toast({
                title: "Error creating connection",
                type: "error",
            });
            console.error("Connection failed:", error);
        }
    };

    const onTestConnection = async () => {
        try {
            const connectorName = connParams.connection_name || `${dataSource}_connection`;
            const { connection_name, ...otherParams } = connParams;
            const response = await tryConnector({
                id: uuidv4(),
                name: connection_name || connectorName,
                params: otherParams,
                client: dataSource
            });
            console.log(response.data)
            if (response.data?.connected) {
                toast({
                    title: "Connection success",
                    type: "success",
                });
            } else {
                toast({
                    title: "Error establishing connection",
                    type: "error",
                });
            }
        } catch (error) {
            console.log("error")
            toast({
                title: "Error establishing connection",
                type: "error",
            });
        };
    }

    return (
        <div className="mt-4 mr-10">
            {isMissingParam ? (
                <div className="text-gray-600">
                    Unfortunately this connection is not available in the current version of KIMBALL. Please check back in future releases.
                </div>
            ) : (
                <div className=" text-gray-800">
                    <div>
                        <div className="text-xl font-bold mb-10">{dataSource.toUpperCase()} Connection Details</div>
                        {/* <div className="grid grid-cols-3 gap-4 mt-10"> */}
                        {fieldParams.map((field, index) => (
                            <div key={index} className="grid grid-cols-7 gap-4 mt-5 align-middle items-center">
                                <div>{field.label}: </div>
                                <div className="col-span-6">
                                    {field.type === "checkbox" ? (
                                        <input
                                            type="checkbox"
                                            name={field.name}
                                            checked={connParams[field.name]}
                                            onChange={(e) =>
                                                setConnParams((prev) => ({
                                                    ...prev,
                                                    [field.name]: e.target.checked,
                                                }))
                                            }
                                            className="border border-gray-300 rounded-md p-2"
                                        />
                                    ) : (
                                        <input
                                            type={field.type}
                                            name={field.name}
                                            value={connParams[field.name]}
                                            onChange={handleChange}
                                            className="border border-gray-300 rounded-md p-2 w-full"
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                        {/* </div> */}
                    </div>

                </div>
            )}

            <div className="flex flex-row justify-between align-middle mt-5">
                <div>
                    <button
                        className="flex bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 col-span-5 mt-4 items-end"
                        onClick={onTestConnection}
                    >
                        Test connection
                    </button>
                </div>
                <div className="flex flex-row gap-4">
                    <button
                        className="flex bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 col-span-5 mt-4 items-end"
                        onClick={() => setStep(0)}
                    >
                        Back
                    </button>
                    <button
                        className="flex bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 col-span-5 mt-4 items-end"
                        onClick={() => {
                            onConnect();
                        }}
                    >
                        Connect
                    </button>
                </div>
            </div>

        </div>
    );
}

export default ConnParamsComponent;
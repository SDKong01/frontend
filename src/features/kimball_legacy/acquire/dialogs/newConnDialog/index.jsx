import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import React, { useMemo } from "react";
import { useConnContext } from "../../contexts/newConnContext";
import ConnParamsComponent from "./paramsComponent";
import DataSourcesComponent from "./dataSourcesComponent";


const NewConnDialog = ({
    isOpen,
    onClose = (dataSource) => { },
}
) => {
    const { step } = useConnContext();

    const DynamicComponent = useMemo(() => {
        switch (step) {
            case 0:
                return <DataSourcesComponent />;
            case 1:
                return <ConnParamsComponent onClose={onClose} />;
            default:
                return <div>Invalid</div>;
        }
    }, [step, onClose]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose} className="w-screen h-screen">
            <DialogContent className="bg-white w-[1300px]">
                <DialogHeader>
                    <DialogTitle className="text-gray-800 text-xl">Create a new connection to a data source</DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Select from a variety of data sources to connect and start importing data into KIMBALL.
                    </DialogDescription>
                </DialogHeader>
                <div className="">
                    {DynamicComponent}
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default NewConnDialog;
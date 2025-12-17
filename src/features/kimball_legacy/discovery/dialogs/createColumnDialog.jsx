import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

const plusIcon = "/images/plus-circle.svg";

const NewColumnDialog = ({
    isOpen,
    onClose = (new_column_name, fixed_value) => { },
}
) => {
    const [option, setOption] = useState(0);

    const [newColumn, setNewColumn] = useState({
        column_name: "New Column",
        fixed_value: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setNewColumn((prev) => ({
            ...prev,
            [name]: value,
        }));
    };



    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[1025px] bg-white">
                <DialogHeader>
                    <DialogTitle className="text-gray-800 text-xl">Create a new column</DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Create a new column by applying transformations to existing columns or by setting a fixed value.
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4 grid grid-cols-5 gap-4">
                    <div className="col-span-2 p-5 bg-gray-50 border border-gray-200 rounded-lg py-5 px-5">
                        <div className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 py-3" onClick={() => setOption(0)}>Fixed value</div>
                        <div className="hover:bg-gray-200 border-gray-200 rounded-lg bg-gray-100 text-gray-800 mt-2 py-3" onClick={() => setOption(1)}>Aggregated column</div>
                    </div>
                    <div className="col-span-3 text-gray-800">
                        <div className={`${option === 0 ? "block" : "hidden"}`}>
                            <div className="text-xl font-bold ">Column Parameters</div>
                            <div className="grid grid-cols-3 gap-4 mt-10">
                                <div>Column Name</div>
                                <div className="col-span-2">
                                    <input type="text" name="column_name" value={newColumn.column_name} onChange={handleChange} className="border border-gray-300 rounded-md p-2 w-full" />
                                </div>
                                <div>Fixed Value</div>
                                <div className="col-span-2">
                                    <input type="text" name="fixed_value" value={newColumn.fixed_value} onChange={handleChange} className="border border-gray-300 rounded-md p-2 w-full" />
                                </div>
                            </div>
                        </div>
                        <div className={`${option === 1 ? "block" : "hidden"}`}>
                            <div className="text-xl font-bold">Create aggregated column</div>
                            <div className="grid grid-cols-5 gap-4 mt-10">
                                <div>Apply regex</div>
                                <div className="col-span-4">
                                    <input type="text" placeholder="Enter regex pattern" className="border border-gray-300 rounded-md p-2 w-full" />
                                </div>
                                <div>Apply function</div>
                                <div className="col-span-4">
                                    <input type="text" placeholder="f(x) = {value} ** 6" className="border border-gray-300 rounded-md p-2 w-full" />
                                </div>
                                <div>Change timezone</div>
                                <div className="col-span-4">
                                    <input type="text" placeholder="Enter timezone" className="border border-gray-300 rounded-md p-2 w-full" />
                                </div>
                                <div>Replace by fixed value</div>
                                <div className="col-span-4">
                                    <input type="text" placeholder="Enter fixed value in the table" className="border border-gray-300 rounded-md p-2 w-full" editable={false} />
                                </div>
                            </div>
                            
                            <div className="flex flex-row gap-4 mt-4 justify-end">
                                <div>
                                    <button className="bg-gray-400 text-white rounded-md p-2">
                                        Coming soon...
                                    </button>
                                </div>

                            </div>
                        </div>
                    </div>
                    {/* Add transformation options here */}
                    <button
                        className="bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 col-span-5 mt-4"
                        onClick={() => {
                            onClose(newColumn.column_name, newColumn.fixed_value);
                        }}
                    >
                        Apply Transformations
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default NewColumnDialog;
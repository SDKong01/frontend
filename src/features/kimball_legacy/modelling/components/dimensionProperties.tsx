import { useState, useEffect } from "react";
import { usePipelineContext } from "@/contexts/dataPipeline";

interface iDimensionalProperties {
    generate_start_date: string;
    generate_end_date: string;
    calendar_year_start: number;
    calendar_year_end: number;
    fiscal_year_start: string;
    fiscal_year_end: string;
    fiscal_period: number;
    working_days: number;
}

export const DimensionProperties: React.FC = () => {
    const { state, updatePipeline } = usePipelineContext();
    const { pipeline } = state;

    const [dimensionalProperties, setDimensionalProperties] = useState<iDimensionalProperties>({
        generate_start_date: "",
        generate_end_date: "",
        calendar_year_start: new Date().getFullYear(),
        calendar_year_end: new Date().getFullYear() + 5,
        fiscal_year_start: "",
        fiscal_year_end: "",
        fiscal_period: 30,
        working_days: 28
    });

    const handleUpdate = (field: keyof iDimensionalProperties, value: string | number) => {
        setDimensionalProperties(prevState => ({
            ...prevState,
            [field]: value
        }));
    };

    useEffect(() => {
        const updatedPipeline = {
            ...pipeline,
            config: {
                ...pipeline.config,
                dimensional_properties: dimensionalProperties
            }
        };
        updatePipeline(updatedPipeline);
    }, [dimensionalProperties, updatePipeline]);

    return (
        <div className="p-5 text-gray-800">
            <h2 className=" text-gray-800  text-3xl font-semibold">Time Dimension Generator</h2>
            <div className="grid grid-cols-7 mt-10 w-[80%] items-center gap-4">
                <div className="">
                    <label className="text-gray-800">Generate Start Date:</label>
                </div>
                <div className="col-span-6">
                    <input
                        type="date"
                        name="generate_start_date"
                        id="generate_start_date"
                        value={dimensionalProperties.generate_start_date || "2000-01-01"}
                        onChange={(e) => handleUpdate("generate_start_date", e.target.value)}
                        className="border border-gray-300 rounded-md p-2 w-full bg-white"
                        placeholder="Datetime dimension"
                    />
                </div>
                <div className="">
                    <label className="text-gray-800">Generate End Date:</label>
                </div>
                <div className="col-span-6 relative">
                    <input
                        type="date"
                        id="generate_end_date"
                        name="generate_end_date"
                        value={dimensionalProperties.generate_end_date || "2026-12-31"}
                        onChange={(e) => handleUpdate("generate_end_date", e.target.value)}
                        className="border border-gray-300 rounded-md p-2 w-full bg-white"
                    // placeholder="Datetime"
                    />

                </div>
                {/* <div className="">
                    <label className="text-gray-800">Calendar Year Start:</label>
                </div>
                <div className="col-span-6">
                    <input
                        type="number"
                        id="calendar-year-start"
                        name="calendar_year_start"
                        value={dimensionalProperties.calendar_year_start}
                        onChange={(e) => handleUpdate("calendar_year_start", Number(e.target.value))}
                        className="border border-gray-300 rounded-md p-2 w-full"
                        placeholder="2018"
                    />

                </div> */}
                {/* <div className="">
                    <label className="text-gray-800">Calendar Year End:</label>
                </div>
                <div className="col-span-6">
                    <input
                        type="number"
                        name="calendar_year_end"
                        value={dimensionalProperties.calendar_year_end}
                        onChange={(e) => handleUpdate("calendar_year_end", Number(e.target.value))}
                        id="calendar-year-end"
                        className="border border-gray-300 rounded-md p-2 w-full"
                        placeholder="2025"
                    />
                </div> */}
                <div className="">
                    <label className="text-gray-800">Fiscal Year Start:</label>
                </div>
                <div className="col-span-6 flex gap-2 items-center">
                    <select
                        id="fiscal-year-start-day"
                        value={(dimensionalProperties.fiscal_year_start || "01/10").split("/")[0]}
                        onChange={(e) => {
                            const month = (dimensionalProperties.fiscal_year_start || "01/10").split("/")[1] || "10";
                            handleUpdate("fiscal_year_start", `${e.target.value}/${month}`);
                        }}
                        className="border border-gray-300 rounded-md p-2 bg-white"
                    >
                        {Array.from({ length: 31 }).map((_, i) => {
                            const day = String(i + 1).padStart(2, "0");
                            return (
                                <option key={day} value={day}>
                                    {day}
                                </option>
                            );
                        })}
                    </select>

                    <select
                        id="fiscal-year-start-month"
                        value={(dimensionalProperties.fiscal_year_start || "01/10").split("/")[1]}
                        onChange={(e) => {
                            const day = (dimensionalProperties.fiscal_year_start || "01/10").split("/")[0] || "01";
                            handleUpdate("fiscal_year_start", `${day}/${e.target.value}`);
                        }}
                        className="border border-gray-300 rounded-md p-2 bg-white"
                    >
                        <option value="01">01 - Ene</option>
                        <option value="02">02 - Feb</option>
                        <option value="03">03 - Mar</option>
                        <option value="04">04 - Abr</option>
                        <option value="05">05 - May</option>
                        <option value="06">06 - Jun</option>
                        <option value="07">07 - Jul</option>
                        <option value="08">08 - Ago</option>
                        <option value="09">09 - Sep</option>
                        <option value="10">10 - Oct</option>
                        <option value="11">11 - Nov</option>
                        <option value="12">12 - Dic</option>
                    </select>
                </div>
                <div className="">
                    <label className="text-gray-800">Fiscal Year End:</label>
                </div>
                <div className="col-span-6 flex gap-2 items-center">
                    <select
                        id="fiscal-year-end-day"
                        value={(dimensionalProperties.fiscal_year_end || "30/09").split("/")[0]}
                        onChange={(e) => {
                            const month = (dimensionalProperties.fiscal_year_end || "30/09").split("/")[1] || "09";
                            handleUpdate("fiscal_year_end", `${e.target.value}/${month}`);
                        }}
                        className="border border-gray-300 rounded-md p-2 bg-white"
                    >
                        {Array.from({ length: 31 }).map((_, i) => {
                            const day = String(i + 1).padStart(2, "0");
                            return (
                                <option key={day} value={day}>
                                    {day}
                                </option>
                            );
                        })}
                    </select>

                    <select
                        id="fiscal-year-end-month"
                        value={(dimensionalProperties.fiscal_year_end || "30/09").split("/")[1]}
                        onChange={(e) => {
                            const day = (dimensionalProperties.fiscal_year_end || "30/09").split("/")[0] || "30";
                            handleUpdate("fiscal_year_end", `${day}/${e.target.value}`);
                        }}
                        className="border border-gray-300 rounded-md p-2 bg-white"
                    >
                        <option value="01">01 - Ene</option>
                        <option value="02">02 - Feb</option>
                        <option value="03">03 - Mar</option>
                        <option value="04">04 - Abr</option>
                        <option value="05">05 - May</option>
                        <option value="06">06 - Jun</option>
                        <option value="07">07 - Jul</option>
                        <option value="08">08 - Ago</option>
                        <option value="09">09 - Sep</option>
                        <option value="10">10 - Oct</option>
                        <option value="11">11 - Nov</option>
                        <option value="12">12 - Dic</option>
                    </select>
                </div>
                {/* <div className="">
                    <label className="text-gray-800">Fiscal Period:</label>
                </div>
                <div className="col-span-6">
                    <input
                        type="number"
                        id="fiscal-period"
                        name="fiscal_period"
                        value={dimensionalProperties.fiscal_period}
                        onChange={(e) => handleUpdate("fiscal_period", Number(e.target.value))}
                        className="border border-gray-300 rounded-md p-2 w-full"
                        placeholder="30"
                    />
                </div> */}
                {/* <div className="">
                    <label className="text-gray-800">Working Days:</label>
                </div>
                <div className="col-span-6">
                    <input
                        type="number"
                        id="working-days"
                        name="working_days"
                        value={dimensionalProperties.working_days}
                        onChange={(e) => handleUpdate("working_days", Number(e.target.value))}
                        className="border border-gray-300 rounded-md p-2 w-full"
                        placeholder="28"
                    />
                </div> */}
            </div>

        </div>
    );
}
import { useEffect, useState } from "react";
import Image from "next/image";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { Trash2Icon, DatabaseIcon, XCircleIcon, XSquareIcon, ImportIcon, SearchIcon, Edit2Icon, RefreshCwIcon } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";

import { fetchSubsets } from "@/services/monza";
import { Subset } from "@/types/monza/subsets";

// Extended Subset type con propiedades adicionales
interface ExogDataset extends Subset {
    dataset_id: string;
    dataset_name: string;
    dataset_shortname: string;
    features: string[];
}

const SelectExogDataset = () => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const [formLoading] = useState<boolean>(false);
    const [isEditing] = useState<boolean>(false);

    const [externalDatasets, setExternalDatasets] = useState<ExogDataset[]>([]);
    const [selectedDatasets, setSelectedDatasets] = useState<ExogDataset[]>([]);
    const [tempDatasets, setTempDatasets] = useState<ExogDataset[]>([]);
    const [idDatasetsSelected, setIdDatasetsSelected] = useState<string[]>([]);

    const onClickImportData = async () => {
        setSelectedDatasets(tempDatasets);
    }

    const loadExternalDatasets = async (mounted: boolean) => {
        try {
            const datasets = await fetchSubsets(DEFAULT_SCHEMA, "_monthly_exog");
            if (mounted) {
                setExternalDatasets(datasets.data as ExogDataset[]);
            }
        } catch (err) {
            console.error('Error fetching external datasets:', err);
        }
    }

    useEffect(() => {
        let mounted = true;

        loadExternalDatasets(mounted);

        return () => {
            mounted = false;
        };
    }, []);

    const isDatasetSelected = (dataset: ExogDataset): boolean => {
        return idDatasetsSelected.includes(dataset.dataset_id);
    }

    const handleOnAdd = (dataset: ExogDataset) => {
        setTempDatasets(prevList => {
            const index = prevList.findIndex(item => item.dataset_id === dataset.dataset_id);
            if (index !== -1) {
                return prevList.filter(item => item.dataset_id !== dataset.dataset_id);
            } else {
                return [...prevList, dataset];
            }
        })

        setIdDatasetsSelected(prevList => {
            const index = prevList.indexOf(dataset.dataset_id);
            if (index !== -1) {
                return prevList.filter(item => item !== dataset.dataset_id);
            } else {
                return [...prevList, dataset.dataset_id]
            }
        })
    }

    return (
        <div>
            {formLoading ? (
                    <div className="flex flex-col mt-2 justify-center items-center h-full">
                        <LoadingCircle color="#4ade80" />
                        <p className="mt-2 text-color-primary font-semibold font-nunito">{`This might take a few minutes, please don't close your browser.`}</p>
                    </div>
                ) : (
                    <>
                        <Dialog>
                            <div className="headermessage mb-6">
                                <div className="headermessage mb-14 mt-14 flex items-center gap-12">
                                    <p className="text-slate-900 font-semibold font-nunito text-2xl">
                                        Select external features data
                                    </p>
                                    <DialogTrigger asChild>
                                        <Button variant="secondary" className="bg-green-100 text-green-700 font-nunito hover:bg-green-100 rounded-sm font-bold flex items-center gap-2">Import features dataset <ImportIcon /> </Button>
                                    </DialogTrigger>
                                </div>
                            </div>
                            <DialogContent className="sm:max-w-[425px] lg:max-w-[708px] bg-white p-8 gap-0">
                                <DialogHeader className="relative">
                                    <DialogTitle className="font-nunito font-semibold mb-8 text-2xl">Import features Dataset</DialogTitle>
                                </DialogHeader>
                                {/* <DialogDescription> */}
                                    <div className='rounded-full relative mb-8'>
                                        <SearchIcon className="absolute left-2 top-2/4 -translate-y-2/4 text-muted-foreground" />
                                        <Input type="search" placeholder="Search" className="border-[1px] h-12 border-solid focus-visible:ring-0 focus-visible:ring-offset-0 focus:focus-visible:border-slate-100 border-slate-100 pl-11 font-nunito rounded-full focus:outline-none ring-0 focus-visible:right-0 focus:box-shadow-none placeholder:text-sm" />
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 mb-8 gap-y-8">
                                        {externalDatasets.map((dataset) => (
                                            <div className="flex flex-col gap-4 min-h-24 justify-between p-3" key={dataset.dataset_id}>
                                                <div className="flex justify-between relative">
                                                    <div className="">
                                                        {dataset?.logo_url ? (
                                                            <Image
                                                                src={dataset.logo_url as string}
                                                                alt={dataset.name ?? dataset.dataset_shortname}
                                                                width={180}
                                                                height={180}
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 bg-slate-100 rounded-md" />
                                                        )}
                                                    </div>
                                                    {isEditing && <XCircleIcon className="absolute -right-3 -top-3 cursor-pointer" />}
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="flex items-center gap-2">
                                                        <Switch
                                                            onClick={() => { handleOnAdd(dataset) }}
                                                            id="backTest"
                                                            checked={isDatasetSelected(dataset)}
                                                            className="bg-white" />
                                                        <Label htmlFor="backTest" className="text-black text-sm font-semibold font-nunito">
                                                            {dataset.dataset_shortname}
                                                        </Label>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                {/* </DialogDescription> */}
                                <DialogFooter>
                                    <div className="w-full flex items-center justify-end">
                                        <DialogClose onClick={onClickImportData} className="px-7 py-3 rounded-md font-nunito group bg-green-100 hover:bg-green-100 text-green-700 flex gap-2 font-bold items-center text-xs">
                                            Ok
                                            {/* <Button onClick={onClickImportData} className="font-nunito group bg-green-100 hover:bg-green-100 text-green-700 flex gap-2 font-bold items-center text-xs"> Ok </Button> */}
                                        </DialogClose>
                                    </div>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        {selectedDatasets.map((dataset) => (
                            <div key={dataset.dataset_id}>
                                <RadioGroup
                                    className="flex flex-col space-y-1 mt-2"
                                >
                                    <Card className="group cursor-pointer bg-white border-[1px] border-slate-200 rounded-md font-nunito mb-4 hover:border-green-400 w-full">
                                        <div className="text-card-foreground flex-wrap group cursor-pointer bg-white rounded-md px-6 py-4 font-nunito flex mb-4 hover:border-green-400 w-full">
                                            <div className="flex xl:w-[30%] md:w-full">
                                                <div className="flex items-center">
                                                    <div className="flex items-center space-x-2">
                                                        <RadioGroupItem id={dataset.dataset_id} value={dataset.dataset_id} checked={true} className="border-slate-200 text-green-500" />
                                                    </div>
                                                </div>
                                                <div className="flex max-w-80 ml-4 gap-6">
                                                    <div className="flex flex-dir-col justify-center items-center">
                                                        <DatabaseIcon className="text-green-500" />
                                                    </div>
                                                    <div>
                                                        <span className="text-slate-400 text-sm">Dataset Name</span>
                                                        <h6 className="text-slate-600 text-xl font-bold">{dataset.dataset_name}</h6>
                                                        <p className="text-slate-400 text-sm">{dataset.description}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="xl:gap-6 md:gap-0 xl:w-[70%] md:w-full lg:flex-nowrap md:flex-wrap xl:mt-0 flex md:mt-5">
                                                <div className="xl:w-1/3 md:w-1/2 lg:w-1/4">
                                                    <h6 className="text-slate-400 mb-1 text-sm">Owner</h6>
                                                    <span className="text-slate-600 text-lg">{dataset.owner}</span>
                                                </div>
                                                <div className="xl:w-1/3 md:w-1/2 lg:w-1/4">
                                                    <h6 className="text-slate-400 mb-1 text-sm">Features</h6>
                                                    <ul>
                                                        {dataset.features?.map((tag: string) => (<li className="mb-3" key={tag}>
                                                            <button className="flex items-center gap-2 text-xs py-0.5 px-2 border-[1px] text-slate-600 border-slate-200 bg-slate-50 rounded border-graylight" type="button">
                                                                {tag}
                                                                <XSquareIcon />
                                                            </button>
                                                        </li>))}
                                                    </ul>
                                                </div>
                                                <div className="xl:w-1/3 md:w-1/2 lg:w-1/4">
                                                    <h6 className="text-slate-400 mb-1 text-sm">Last Updated</h6>
                                                    <span className="text-slate-600 text-lg">{'April 22, 2024'}</span>
                                                </div>
                                                <div className="flex flex-col gap-3 justify-center lg:flex lg:w-auto lg:flex-col lg:gap-3 lg:justify-center md:flex-row md:w-full">
                                                    <Edit2Icon className="cursor-pointer" />
                                                    <Trash2Icon className="cursor-pointer" />
                                                    <RefreshCwIcon className="cursor-pointer" />
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </RadioGroup>
                            </div>
                        ))
                        }
                    </>
                )}
        </div >
    )
}

export default SelectExogDataset;

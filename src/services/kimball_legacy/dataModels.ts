import { get } from "@/utilities/apis";
import { dataModelsUrl } from "./urls";
import { DataModel } from "@/types/dataModel";

export const fetchDataModels = async (): Promise<DataModel[]> => {
    return get(`${dataModelsUrl}`, {}, "kimball").then((response) => {
        const data = response.data as { data: any[] };
        const dataModels: DataModel[] = data.data.map((dm: any) => ({
            name: dm.name,
            model_type: dm.model_type,
            columns: dm.columns,
            description: dm.description || undefined,
            beauty_name: dm.beauty_name || undefined
        }));
        return dataModels;
    }   ).catch((error) => {
        throw error;
    });
};
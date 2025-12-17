import { useEffect, useState } from "react";
import { fetchSubsets } from "@/services/monza";
import { DatasetCard } from "@/components/composed/DatasetCard";
import { Subset } from "@/types/monza/subsets";
import { fetchData, fetchStats } from "@/services/senna/mlFlow";


interface SubsetListProps {
    handleDatasetSelect: (subset: Subset) => void;
}

export const handleClickStats = (subset: Subset) => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const processStats = async () => {
        try {
            const stats = await fetchStats("clickhouse", DEFAULT_SCHEMA, subset.physical_name);
            console.log("Fetched stats for subset", subset.name, stats);
            // Handle stats as needed
        } catch (err) {
            console.error('Error fetching stats for subset:', err);
        }
    };

    processStats();
}

export const handleClickData = (subset: Subset) => {
    const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const processStats = async () => {
        try {
            const data = await fetchData("clickhouse", DEFAULT_SCHEMA, subset.physical_name);
            console.log("Fetched data for subset", subset.name, data);
            // Handle data as needed
        } catch (err) {
            console.error('Error fetching data for subset:', err);
        }
    };
    processStats();
}

export const SubsetList = ({ handleDatasetSelect }: SubsetListProps) => {
    const [datasets, setDatasets] = useState<Subset[]>([]);
    const [loading, setLoading] = useState(true);

    const loadDatasets = async (isMounted: boolean) => {
        try {
            setLoading(true);
            const datasets = await fetchSubsets();
            if (isMounted) {
                setDatasets(datasets.data);
            }
        } catch (err) {
            if (isMounted) {
                console.error('Error fetching datasets:', err);
            }
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    };
    useEffect(() => {
        let isMounted = true;

        loadDatasets(isMounted);

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <>
            {datasets.length > 0 && (
                datasets.map((dataset) => (
                    <DatasetCard
                        key={dataset.name}
                        name={dataset.name}
                        description={dataset.description || ""}
                        owner={""}
                        tags={dataset.tags || []}
                        onEdit={() => console.log(`Edit dataset ${dataset.name}`)}
                        onDelete={() => console.log(`Delete dataset ${dataset.name}`)}
                        onSelect={() => handleDatasetSelect(dataset)}
                    />
                ))
            )}
        </>
    )
}
import React, { useState, useEffect } from "react";
import { usePipelineContext } from "@/contexts/dataPipeline";
import DataCategorization, { IBoxConfig, DataItem } from "@/components/composed/kimball_legacy/DataCategorization";

interface TabData {
    name: string;
    value: number;
}

interface HierarchyNode {
    column_name: string;
    category: string;
    deepness: number;
}

export function Hierarchy() {
    const { state } = usePipelineContext();
    const { pipeline } = state;
    const [tabValue, setTabValue] = useState<number>(0);
    const [hierarchyBoxConfigs, setHierarchyBoxConfigs] = useState<IBoxConfig[]>([]);
    const [hierarchyItems, setHierarchyItems] = useState<DataItem[]>([]);

    useEffect(() => {
        let rawHierarchy: HierarchyNode[] = pipeline.metadata?.hierarchy || [];
        const seen = new Set<string>();
        rawHierarchy = rawHierarchy.filter(node => {
            if (!node.column_name || seen.has(node.column_name)) return false;
            seen.add(node.column_name);
            return true;
        });
        const distinctCategories = Array.from(new Set(rawHierarchy.map(node => node.category)));

        const newHierarchyBoxConfigs: IBoxConfig[] = distinctCategories.filter(category => category !== "Sales Details").map(category => ({
            category,
            title: category.charAt(0).toUpperCase() + category.slice(1),
            description: "",
        }));

        const newHierarchyItems: DataItem[] = rawHierarchy.filter(node => node.column_name && node.category).map((node, index) => ({
            id: String(index + 1),
            label: node.column_name,
            category: node.category,
            deepness: node.deepness,
        }));
        setHierarchyBoxConfigs(newHierarchyBoxConfigs);
        setHierarchyItems(newHierarchyItems);
    }, [pipeline]);


    const tabsData: TabData[] = [
        {
            "name": "Hierarchy",
            "value": 0
        },
        {
            "name": "Data preview",
            "value": 1
        }
    ];

    return (
        <>
            <div className={`${tabValue === 0 ? "block" : "hidden"}`}>
                {hierarchyItems.length > 0 && (
                    <DataCategorization
                        items={hierarchyItems}
                        configs={hierarchyBoxConfigs}
                    />
                )}

            </div>
        </>
    );
}

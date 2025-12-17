import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { listKTablesService, deleteKtableService } from "@/services/kimball_legacy/ktables";
import KtableCardComponent from "@/components/composed/KtableItemCard";
import { ListKTables } from "@/types/kTable";

interface iKtableSummary {
    tableName: string;
    tableId: string;
    modifyDate: string;
    createdDate: string;
    isComplete: boolean;
}



export default function KtablesListing() {
    const [ktables, setKtables] = useState<iKtableSummary[]>([]);

    useEffect(() => {
        const fetchKtables = async () => {
            try {
                const response = await listKTablesService();
                const parsedKtables: iKtableSummary[] = response.items.map((item: ListKTables) => ({
                    tableName: item.name,
                    tableId: item.id,
                    modifyDate: item.updated_at || "N/A",
                    createdDate: item.created_at || "N/A",
                    isComplete: true
                }));
                setKtables(parsedKtables);
            } catch (error) {
                console.error("Error fetching ktables:", error);
            }
        };
        fetchKtables();
    }, []);

    const onClickDelete = async (id: string) => {
        try {
            await deleteKtableService(id);
            setKtables((prevKtables) => prevKtables.filter((ktable) => ktable.tableId !== id));
        } catch (error) {
            console.error("Error deleting ktable:", error);
        }
    };

    return (
        <div className="w-full">
            <div className="flex flex-col gap-4">
                {ktables.length > 0 && ktables.map((ktable) => (
                    <div
                        key={ktable.tableId}
                        className={`rounded border ${"border-gray-200"}`}
                    >
                        <div>
                            <KtableCardComponent
                                tableName={ktable.tableName}
                                tableID={ktable.tableId}
                                modifyDate={ktable.modifyDate}
                                createdDate={ktable.createdDate}
                                onClickDelete={onClickDelete}
                            />
                        </div>
                    </div>
                ))}
                {ktables.length === 0 && (
                    <div className="text-center py-8 text-slate-400">
                        No KTables found
                    </div>
                )}
            </div>
        </div>
    );
}
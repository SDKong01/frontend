"use client";
import PaginatedLayout from "@/components/layouts/PaginatedListLayout";
import PipelinesListing from "@/features/kimball_legacy/pipelinesList/components/PipelinesList";

const Page = () => {
    return (
        <div>
            <PaginatedLayout title="Data Pipelines">
                <PipelinesListing />
            </PaginatedLayout>
        </div>
    );
};

export default Page;

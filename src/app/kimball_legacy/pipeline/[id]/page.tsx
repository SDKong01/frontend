import React from "react";
import PipelineContent from "./PipelineContent";

export async function generateStaticParams() {
    return [{ id: 'default' }];
}

const EdipPipelinePage = () => {
    return <PipelineContent />;
};

export default EdipPipelinePage;
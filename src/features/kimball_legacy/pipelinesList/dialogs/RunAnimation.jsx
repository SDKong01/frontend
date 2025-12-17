import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CreatePipelineAnimation } from "@/components/composed/kimball_legacy/CreatingPipelineAnimation";


const RunAnimationDialog = ({
    isOpen,
    onClose = () => { },
}
) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[1025px] bg-white">
                <DialogHeader>
                    <DialogTitle className="text-gray-800 text-xl py-10">Runing the pipeline</DialogTitle>
                    {/* <DialogDescription className="text-gray-600">
                        Running the pipeline.
                    </DialogDescription> */}
                </DialogHeader>
                <><CreatePipelineAnimation startAnimation={true} /></>
            </DialogContent>
        </Dialog>
    );
}

export default RunAnimationDialog;
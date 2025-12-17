import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";


const DeleteConnDialog = ({
    isOpen,
    onClose = () => { },
    handleDeleteConn = (id) => { },
    connName,
    connId
}
) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[1025px] bg-white">
                <DialogHeader>
                    <DialogTitle className="text-gray-800 text-xl">Delete Connection</DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Are you sure you want to delete the connection &quot;{connName}&quot;? This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex items-center gap-2 mt-2 justify-center">
                <button
                    onClick={() => {handleDeleteConn(connId); onClose();}}
                    className="bg-rose-600 text-white rounded-md p-2 hover:bg-rose-700 transition-colors"
                >
                    Delete
                </button>
                </div>
                {/* <DialogContent>
                    <button onClick={() => handleDeleteConn(connId)}>Delete</button>
                </DialogContent> */}
            </DialogContent>
        </Dialog>
    );
}

export default DeleteConnDialog;
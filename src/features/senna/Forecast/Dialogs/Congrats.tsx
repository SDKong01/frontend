// import React from 'react';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../../../ui/Dialog';
// import { Button } from '../../../../ui/Button';
// import { useRouter } from "next/router";

// const CongratsDialog = ({ isOpen, onClose = () => { } }) => {

//     const router = useRouter();

//     return (
//         <Dialog open={isOpen} onOpenChange={onClose}>
//             <DialogContent
//                 shouldHideCloseIcon={false}
//                 className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0"
//             >
//                 <DialogHeader>
//                     <DialogTitle className="font-nunito">
//                         <p className="text-color-primary font-semibold text-lg leading-7 text-center mb-1">
//                             Congratulations!
//                         </p>
//                         <p className="text-color-dialogTitle text-center text-lg">
//                             Your flow has been saved
//                         </p>
//                     </DialogTitle>
//                     <DialogDescription className="font-nunito font-normal text-sm text-slate-500 text-center mt-2">
//                         Saved flows allow you to compare predictions from different models or scenarios, helping you make the most informed decisions
//                         <div className="flex items-center justify-center">
//                             <Button
//                                 className="font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px] mt-4"
//                                 onClick={() => router.push("/user/dashboard")}
//                             >
//                                 Back to Flows
//                             </Button>
//                         </div>
//                     </DialogDescription>
//                 </DialogHeader>
//             </DialogContent>
//         </Dialog>
//     );
// };

// export default CongratsDialog;

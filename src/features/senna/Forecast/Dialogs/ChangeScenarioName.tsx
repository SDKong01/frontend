// import React, { useMemo, useState } from 'react';
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../../ui/Dialog';
// import { Form, FormField, FormItem, FormMessage } from '../../../../ui/Form';
// import { Input } from '../../../../ui/Input';
// import { Button } from '../../../../ui/Button';
// import { yupResolver } from "@hookform/resolvers/yup"
// import * as Yup from 'yup';
// import { useForm } from 'react-hook-form';
// import { useToast } from "../../../../../hooks";
// import axiosFastAPI from "../../../../../service/axios-fastAPI";
// import apiEndpoints from '../../../../../constants/apiEndpoints';

// const ChangeScenarioName = ({ isOpen, onClose = () => { }, scenearioName }) => {
//     const { toast } = useToast();
//     const [isSavingFlow, setIsSavingFlow] = useState(false);

//     const flowFormSchema = Yup.object().shape({
//         flowName: Yup.string().required('Scenario Name is a required'),
//     });

//     const flowForm = useForm({
//         resolver: yupResolver(flowFormSchema)
//     });

//     const flowSaveHandler = async (data) => {
//         setIsSavingFlow(true);
//         const payload = {
//             scenario: scenearioName,
//             new_name: data?.flowName,
//         }
//         axiosFastAPI.put(apiEndpoints.scenarios, payload).then(() => {
//             onClose();
//             // openCongratsDialog();
//         }).catch(error => {
//             toast({
//                 title: `Error Saving Flow!`,
//                 type: 'error'
//             });
//             console.log(error)
//         }).finally(() => {
//             setIsSavingFlow(false);
//         })
//     };

//     const modalData = useMemo(() => {
//         return {
//             title: 'Save your risk analysis scenario',
//             description: 'Please input the name of the risk analysis and provide any additional metadata or notes that may help in identifying this analysis in the future.',
//             buttonText: 'Save'
//         }
//     }, []);

//     return (
//         <>
//             <Dialog open={isOpen} onOpenChange={onClose}>
//                 <DialogContent
//                     shouldHideCloseIcon={false}
//                     className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0"
//                 >
//                     <DialogHeader>
//                         <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
//                             {modalData.title}
//                         </DialogTitle>
//                         <DialogDescription className="font-nunito font-normal">
//                             {/* {isRememberToSaveFlowDialog && <span className="text-sm text-slate-500 my-2 leading-5">{`Don't forget to save your changes! Give your flow a unique name to easily identify it later. Saving ensures you don't lose any work.`}</span>} */}
//                             <Form {...flowForm}>
//                                 <form onSubmit={flowForm.handleSubmit(flowSaveHandler)}>
//                                     <FormField
//                                         control={flowForm.control}
//                                         name="flowName"
//                                         render={({ field }) => (
//                                             <FormItem>
//                                                 <Input
//                                                     className="mt-2 bg-white placeholder:text-slate-400 focus-visible:ring-0 focus:outline-primary focus:focus-visible:border-color-primary shadow-none focus-visible:ring-offset-0 px-3 py-2 border border-slate-200 rounded-[6px]"
//                                                     type="text"
//                                                     placeholder="Enter flow name here"
//                                                     value={field.value}
//                                                     onChange={field.onChange}
//                                                     onBlur={field.onBlur}
//                                                 />
//                                                 <FormMessage />
//                                             </FormItem>
//                                         )}
//                                     />
//                                     <DialogFooter className="mt-4">
//                                         <Button
//                                             className="font-nunito font-bold flex items-center gap-2 py-2 px-4 border border-slate-200 text-slate-900 bg-white hover:text-slate-900 hover:bg-slate-100 text-[14px] rounded-[6px]"
//                                             type="button"
//                                             onClick={onClose}
//                                         >
//                                             Cancel
//                                         </Button>
//                                         <Button
//                                             className="font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px]"
//                                             type="submit"
//                                             disabled={isSavingFlow}
//                                         >
//                                             {isSavingFlow ? 'Saving...' : modalData.buttonText}
//                                         </Button>
//                                     </DialogFooter>
//                                 </form>
//                             </Form>
//                         </DialogDescription>
//                     </DialogHeader>
//                 </DialogContent>
//             </Dialog>
//         </>
//     );
// };

// export default ChangeScenarioName;

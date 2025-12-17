// import React, { useMemo, useState, useEffect } from 'react';
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../../ui/Dialog';
// import { Form, FormField, FormItem, FormMessage } from '../../../../ui/Form';
// import { Button } from '../../../../ui/Button';
// import { yupResolver } from "@hookform/resolvers/yup"
// import * as Yup from 'yup';
// import { useForm } from 'react-hook-form';
// import { useDataset } from '../../../../../contexts';
// import CongratsDialog from './CongratsDialog';
// import axiosFastAPI from "../../../../../service/axios-fastAPI";
// import { ExcelLogo, MonzaLogo } from '../../../../icons';
// import apiEndpoints from "../../../../../constants/apiEndpoints";
// import CheckBoxRadio from '../../../../common/CheckBoxRadio';
// import { useToast } from '../../../../../hooks';
// import { Input } from '../../../../ui/Input';

// const SaveFlowDialog = ({ isOpen, onClose = () => { }, isRememberToSaveFlowDialog, forecastUrl }) => {
//     const [isOpenCongratsDialog, setIsOpenCongratsDialog] = useState(false);
//     const [scenarios, setScenarios] = useState([]);
//     const [selectedScenarios, setSelectedScenarios] = useState({});
//     const [isSelectAll, setIsSelectAll] = useState(false);
//     const [selectedExport, setSelectedExport] = useState(null);
//     const { toast } = useToast()
//     const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);

//     const flowFormSchema = Yup.object().shape({
//         flowName: Yup.string().required('Flow Name is required'),
//     });

//     const flowForm = useForm({
//         resolver: yupResolver(flowFormSchema),
//         mode: "onChange",
//     });

//     const { allStepsData } = useDataset();
//     const { flowId } = allStepsData;

//     const openCongratsDialog = () => setIsOpenCongratsDialog(true);
//     const closeCongratsDialog = () => setIsOpenCongratsDialog(false);

//     useEffect(() => {
//         const fetchScenarios = async () => {
//             try {
//                 const response = await axiosFastAPI.get(`${apiEndpoints.scenarios}`);
//                 let data = response.data || [];
//                 if (!Array.isArray(data)) {
//                     data = Object.values(data);
//                 }
//                 setScenarios(data);
//                 const initialSelections = {};
//                 data.forEach((s) => {
//                     initialSelections[s.id] = s.id === "forecast"; // default
//                 });
//                 setSelectedScenarios(initialSelections);
//                 setIsSelectAll(Object.values(initialSelections).every(Boolean));
//             } catch (error) {
//                 console.error("Failed to fetch scenarios:", error);
//             }
//         };

//         fetchScenarios();
//     }, []);

//     const handleSelectAllChange = () => {
//         const newSelectAll = !isSelectAll;
//         setIsSelectAll(newSelectAll);

//         const updatedSelections = {};
//         scenarios.forEach((s) => {
//             updatedSelections[s.id] = newSelectAll;
//         });
//         setSelectedScenarios(updatedSelections);
//     };

//     // Handle individual scenario toggle
//     const handleScenarioChange = (scenarioId) => {
//         setSelectedScenarios(prev => {
//             const updated = {
//                 ...prev,
//                 [scenarioId]: !prev[scenarioId],
//             };
//             setIsSelectAll(Object.values(updated).every(Boolean));
//             return updated;
//         });
//     };

//     const getSelectedScenarios = () => {
//         return Object.entries(selectedScenarios)
//             .filter(([isSelected]) => isSelected)
//             .map(([scenarioId]) => scenarioId)
//             .join(',');
//     };

//     const onClickExportToExcel = async () => {
//         try {
//             const scenarios = getSelectedScenarios();
//             const exportUrl = `${forecastUrl}?export_to=excel&scenarios=${scenarios}&flow_id=${flowId}`;
//             const response = await axiosFastAPI.get(exportUrl, { responseType: "blob" });

//             const url = window.URL.createObjectURL(new Blob([response.data]));
//             const link = document.createElement("a");
//             link.href = url;
//             link.setAttribute("download", "forecast.xlsx");
//             document.body.appendChild(link);
//             link.click();
//             link.remove();
//             toast({
//                 title: "Exported to Excel successfully!",
//                 type: "success"
//             });
//         } catch {
//             toast({
//                 title: "Export to Excel failed!",
//                 type: "error"
//             });
//         }
//     };

//     const onClickSaveOnMonza = async () => {
//         try {
//             const scenarios = getSelectedScenarios();
//             const exportUrl = `${forecastUrl}?export_to=monza&scenarios=${scenarios}&flow_id=${flowId}`;
//             await axiosFastAPI.get(exportUrl);
//             toast({
//                 title: "Saved to Monza successfully!",
//                 type: "success"
//             });
//         } catch {
//             toast({
//                 title: "Save to Monza failed!",
//                 type: "error"
//             });
//         }
//     };

//     const handleExport = () => {
//         if (selectedExport === "excel") {
//             onClickExportToExcel();
//         } else if (selectedExport === "monza") {
//             onClickSaveOnMonza();
//         } else {
//             toast({
//                 title: "Please select Excel or Monza before exporting",
//                 type: "error"
//             });
//         }
//     };

//     const saveFlowNameHandler = async (data) => {
//         onClose(data.flowName);
//         setIsExportDialogOpen(true);
//     };

//     const flowSaveHandler = async () => {
//         setIsExportDialogOpen(false);
//         openCongratsDialog();
//     };

//     const modalFlowNameData = useMemo(() => {
//         if (isRememberToSaveFlowDialog) {
//             return {
//                 title: 'Remember to Save Your Flow',
//                 description: `"Don't forget to save your changes! Give your flow a unique name to easily identify it later. Saving ensures you don't lose any work.`,
//                 buttonText: 'Save Flow'
//             }
//         }
//         return {
//             title: 'Please input the name of the flow',
//             description: 'Your flow has been saved successfully!',
//             buttonText: 'Save'
//         }
//     }, [isRememberToSaveFlowDialog])

//     const modalData = useMemo(() => {
//         if (isRememberToSaveFlowDialog) {
//             return {
//                 title: 'Remember to Save Your Flow',
//                 description: `"Don't forget to save your changes! Give your flow a unique name to easily identify it later. Saving ensures you don't lose any work.`,
//                 buttonText: 'Save Flow'
//             }
//         }
//         return {
//             title: 'Export',
//             description: 'Select Data to Export:',
//             buttonText: 'Go to Flows'
//         }
//     }, [isRememberToSaveFlowDialog]);

//     return (
//         <>
//             <CongratsDialog 
//                 isOpen={isOpenCongratsDialog} 
//                 onClose={closeCongratsDialog} 
//             />

//         <Dialog open={isOpen} onOpenChange={onClose}>
//                 <DialogContent
//                     shouldHideCloseIcon={false}
//                     className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0"
//                 >
//                     <DialogHeader>
//                         <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
//                             {modalFlowNameData.title}
//                         </DialogTitle>
//                         <DialogDescription className="font-nunito font-normal">
//                             {isRememberToSaveFlowDialog && <span className="text-sm text-slate-500 my-2 leading-5">{`Don't forget to save your changes! Give your flow a unique name to easily identify it later. Saving ensures you don't lose any work.`}</span>}
//                             <Form {...flowForm}>
//                                 <form onSubmit={flowForm.handleSubmit(saveFlowNameHandler)}>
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
//                                             disabled={!flowForm.formState.isValid}
//                                             onClick={()=>{
//                                                 onClose()
//                                                 setIsExportDialogOpen(true) 
//                                             }}
//                                         >
//                                             {modalFlowNameData.buttonText}
//                                         </Button>
//                                     </DialogFooter>
//                                 </form>
//                             </Form>
//                         </DialogDescription>
//                     </DialogHeader>
//                 </DialogContent>
//             </Dialog>

//             <Dialog open={isExportDialogOpen} onOpenChange={()=>setIsExportDialogOpen(false)}>
//                 <DialogContent
//                     shouldHideCloseIcon={true}
//                     className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0 rounded-lg"
//                 >
//                     <DialogHeader className="grid gap-[15px]">
//                         <DialogTitle className="font-nunito text-[#0F172A] text-[24px] leading-[32px] -tracking-[.6px] font-semibold">
//                             {modalData.title}
//                         </DialogTitle>
//                         <DialogDescription className="font-nunito font-normal !m-0">
//                             <div className='flex gap-8'>
//                                 <span className="text-sm text-black font-bold leading-[24px] py-[9px]">{modalData.description}</span>
//                                 <CheckBoxRadio
//                                     id="SelectAll"
//                                     label="Select All"
//                                     type="checkbox"
//                                     checked={isSelectAll}
//                                     indeterminate={
//                                         Object.values(selectedScenarios).some(Boolean) &&
//                                         !Object.values(selectedScenarios).every(Boolean)
//                                     }
//                                     onChange={handleSelectAllChange}
//                                     layout="vertical-top"
//                                 />
//                             </div>
//                             <Form {...flowForm}>
//                                 <form onSubmit={flowForm.handleSubmit(flowSaveHandler)}>
//                                     <div className="mt-4">
//                                         {scenarios?.map((scenario) => (
//                                             <CheckBoxRadio
//                                                 key={scenario.id}
//                                                 id={scenario.id}
//                                                 label={scenario.id === "forecast" ? "K-Model Forecast (Base)" : scenario.name}
//                                                 type="checkbox"
//                                                 checked={selectedScenarios[scenario.id] || false}
//                                                 onChange={() => handleScenarioChange(scenario.id)}
//                                             />
//                                         ))}
//                                     </div>
//                                     {/* <div className='mb-4 mt-[22px]'>
//                                         <CheckBoxRadio id="IncludeScenarios" label="Include Scenarios (Exogenous Features):" onChange={() => { }} layout="left-right" />
//                                     </div> */}
//                                     <div className='flex items-center mt-4'>
//                                         <p className="text-[14px] text-black font-bold leading-[20px] w-[97px]">Export to:</p>
//                                         <div className="flex gap-[3px] items-center">
//                                             <button
//                                                 type="button"
//                                                 onClick={() => setSelectedExport("excel")}
//                                                 className={`flex flex-col items-center gap-2 p-2 rounded-lg border 
//                                                     ${selectedExport === "excel" ? "bg-slate-200" : "hover:bg-slate-100"}`}
//                                             >
//                                                 <ExcelLogo alt="Excel" className="w-10 h-10" />
//                                             </button>
//                                             <button
//                                                 type="button"
//                                                 onClick={() => setSelectedExport("monza")}
//                                                 className={`flex flex-col items-center gap-2 p-2 rounded-lg border 
//                                                     ${selectedExport === "monza" ? "bg-slate-200" : "hover:bg-slate-100"}`}
//                                             >
//                                                 <MonzaLogo alt="Monza" className="w-10 h-10" />
//                                             </button>
//                                         </div>
//                                     </div>

//                                     <DialogFooter className="mt-6 flex justify-between">
//                                         <Button
//                                             type="button"
//                                             onClick={handleExport}
//                                             className="border border-slate-300 text-slate-700 bg-white hover:bg-slate-100 px-4 py-2 rounded-md"
//                                         >
//                                             Export
//                                         </Button>
//                                         <Button
//                                             type="button"
//                                             onClick={() => {
//                                                 onClose();
//                                                 setIsExportDialogOpen(false);    
//                                                 openCongratsDialog();
//                                             }}
//                                             className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
//                                         >
//                                             Next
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

// export default SaveFlowDialog;

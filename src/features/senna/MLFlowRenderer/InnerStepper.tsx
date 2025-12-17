import React from 'react';
import { useMLFlowContext } from '@/contexts/mlFlow/store';
import { CheckIcon } from 'lucide-react';

const stepperList = (currentIndex: number, length: number, tabName: string, currentInnerStepIndex: number) => {
    const isActive = currentInnerStepIndex === currentIndex;
    const isSuccess = currentInnerStepIndex > currentIndex;

    switch (currentIndex) {
        case 0:
            return (<li key={`step-${currentIndex}`} className={`flex max-w-[335px] gap-1 w-full md:w-full items-center text-green-600 dark:text-green-500 sm:after:content-[''] after:max-w-[100%] after:w-full after:h-[2px] ${isSuccess ? 'after:bg-green-400 ' : 'after:bg-amber-400 '} after:border-1 after:hidden sm:after:inline-block after:mx-[0px] xl:after:mx-[0] after:ml-3 dark:after:border-color-focusGreen mr-2 font-nunito`}>
                <span className={` whitespace-nowrap flex bg-green- items-center ${isActive ? 'text-amber-400' : 'text-color-steptext'} after:content-['/'] sm:after:hidden after:mx-[23px] after:text-gray-200 dark:after:text-gray-500 font-nunito"`}>
                    {isSuccess ? <span className="w-8 h-8 rounded-full bg-green-400 text-lg text-white text-center flex items-center justify-center mr-2"><CheckIcon className="text-white" /></span> : <span className={`me-4 w-8 h-8 rounded-full ${isActive ? 'bg-amber-400 text-lg text-amber-700' : 'bg-transparent text-color-disabled border border-slate-200'} text-center flex items-center justify-center mr-2`}>{currentIndex + 1}</span>}
                    <span className={`mr-4 lg:text-lg md:text-xs lg:leading-normal md:leading-loose ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>{tabName}</span>
                </span>
            </li>)
        case length - 1:
            return (
                <li key={`step-${currentIndex}`} className="w-fit flex items-center whitespace-nowrap font-nunito">
                    {isSuccess ? <span className="w-8 h-8 rounded-full bg-green-400 text-lg text-white text-center flex items-center justify-center mr-2"><CheckIcon className="text-white" /></span> : <span className={`me-4 w-8 h-8 rounded-full ${isActive ? 'bg-amber-400 text-lg text-amber-700' : 'bg-transparent text-color-steptext text-slate-400 border-slate-200 border'} flex items-center justify-center text-lg text-center mr-2 font-nunito`}>{currentIndex + 1}</span>}
                    <span className={`mr-4 lg:text-lg md:text-xs lg:leading-normal md:leading-loose ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>{tabName}</span>
                </li>
            )
        default:
            return (
                <li key={`step-${currentIndex}`} className={`flex max-w-[340px] w-full gap-1 md:w-full items-center after:content-[''] after:max-w-[100%] after:w-full after:h-[2px] after:border-b  ${isSuccess ? 'after:bg-green-500 ' : '    after:bg-amber-400 '} after:border-1 after:hidden sm:after:inline-block after:mx-[0px] xl:after:mx-[0px] after:ml-3 dark:border-color-focusGreen mr-2 font-nunito`}>
                    <span className={` whitespace-nowrap flex items-center ${isActive ? 'text-color-hovered' : 'text-color-steptext'} after:content-['/'] sm:after:hidden after:mx-[23px] after:text-gray-200 dark:after:text-gray-500 font-nunito`}>
                        {isSuccess ? <span className="w-8 h-8 rounded-full bg-green-400 text-lg text-white text-center flex items-center justify-center mr-2"><CheckIcon className="text-white" /></span> : <span className={`me-4 w-8 h-8 rounded-full ${isActive ? 'bg-amber-400 text-lg text-amber-700' : 'bg-transparent text-text-slate-400 border border-slate-200'}	flex items-center justify-center text-lg text-center mr-2`}>{currentIndex + 1}</span>}
                        <span className={`mr-4 lg:text-lg md:text-xs lg:leading-normal md:leading-loose ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>{tabName}</span>
                    </span>
                </li>
            )
    }
};

const InnerStepper = () => {
    const { state } = useMLFlowContext();
    const { steps, step: currentStepIndex, innerStep: innerStepFromMLFlow } = state;
    const currentStep = steps[currentStepIndex];
    const substeps = currentStep?.substeps ?? [];

    // const searchHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     dispatch(searchValue(e.target.value));
    // }

    return (
        <>
            <div className='grid lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8'>
                <div className='md:col-span-3 lg:col-span-3 xl:col-span-2'>
                    <ol className="p-2 rounded-full bg-white flex items-center gap-1 w-full text-sm font-medium text-center text-gray-500 dark:text-gray-400 sm:text-base">
                        {substeps.map((tab, index) => stepperList(index, substeps.length, tab?.name ?? '', innerStepFromMLFlow))}
                    </ol>
                </div>
                {/* {shouldDisplaySearchInput && <div className='rounded-full relative'>
            <SearchIcon className="absolute left-2 top-2 text-muted-foreground" />
            <Input type="search" placeholder="Search" className="pl-8 font-nunito rounded-full border-none focus:outline-none ring-0 focus-visible:right-0 focus:box-shadow-none" onChange={searchHandler}/>
        </div>} */}
            </div>
        </>
    );
}

export default InnerStepper;

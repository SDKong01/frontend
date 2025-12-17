import { useState, useEffect } from "react";

import { DatabaseIcon } from "lucide-react";
import { ViewIcon } from "lucide-react";
import { FileIcon } from "lucide-react";
import { UploadCloudIcon } from "lucide-react";

// Definir las props correctamente
interface CreatePipelineAnimationProps {
    onComplete?: () => void;
    startAnimation?: boolean; // Nuevo prop para el trigger
}

const stepperData = [
    {
        name: "Acquire",
        icon: <DatabaseIcon />,
        substeps: [
            {
                label: "Cloning vehicles_data",
                loadingTime: 2000
            }, {
                label: "Cloning dealers_sales_*",
                loadingTime: 8000
            }, {
                label: "Cloning dealers_regions",
                loadingTime: 2000
            }]
    },
    {
        name: "Discover",
        icon: <ViewIcon />,
        substeps: [{
            label: "Aplying transformations",
            loadingTime: 6000
        }]
    },
    {
        name: "Model",
        icon: <FileIcon />,
        substeps: [{
            label: "Building model",
            loadingTime: 2000
        }]
    },
    {
        name: "Deploy",
        icon: <UploadCloudIcon />,
        substeps: [
            //     {
            //     label: "Deploying Pipeline",
            //     loadingTime: 4000
            // }, 
            {
                label: "Creating K-Table",
                loadingTime: 6000
            }, {
                label: "Creating K-Cube",
                loadingTime: 6000
            }]
    },
];

const LoadingCircle = ({ color = "currentColor" }) => {
    return (
        <div>
            <svg
                className="animate-spin -ml-1 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke={color}
                    strokeWidth="4"
                />
                <path
                    className="opacity-75"
                    fill={color}
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
            </svg>
        </div>
    );
};

export const CreatePipelineAnimation: React.FC<CreatePipelineAnimationProps> = ({
    onComplete = () => { },
    startAnimation = false // Valor por defecto false
}) => {
    const [activeStep, setActiveStep] = useState<number>(0);
    const [activeSubstep, setActiveSubstep] = useState<number>(0);
    const [completedSubsteps, setCompletedSubsteps] = useState<number[]>([]);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [allCompleted, setAllCompleted] = useState<boolean>(false);
    const [animationStarted, setAnimationStarted] = useState<boolean>(false);

    // useEffect para detectar cuándo iniciar la animación
    useEffect(() => {
        if (startAnimation && !animationStarted && !allCompleted) {
            setAnimationStarted(true);
        }
    }, [startAnimation, animationStarted, allCompleted]);

    // useEffect separado para detectar cuando TODO termina
    useEffect(() => {
        if (allCompleted) {
            // Agregar un pequeño delay para que se vea la animación final
            const timer = setTimeout(() => {
                onComplete();
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [allCompleted, onComplete]);

    // useEffect principal - SOLO corre si la animación ha sido iniciada
    useEffect(() => {
        // No hacer nada si la animación no ha iniciado
        if (!animationStarted || allCompleted || activeStep >= stepperData.length) {
            return;
        }

        const currentStep = stepperData[activeStep];
        const currentSubstep = currentStep.substeps[activeSubstep];

        if (!currentSubstep) {
            // No hay más substeps en este step, pasar al siguiente
            setActiveStep(prev => prev + 1);
            setActiveSubstep(0);
            setCompletedSubsteps([]);
            return;
        }

        // Marcar como procesando
        setIsProcessing(true);

        const timer = setTimeout(() => {
            // Completar el substep actual
            setCompletedSubsteps(prev => [...prev, activeSubstep]);
            setIsProcessing(false);

            // Verificar si todos los substeps están completos
            const totalSubsteps = currentStep.substeps.length;
            const completedCount = completedSubsteps.length + 1; // +1 porque acabamos de completar uno

            if (completedCount >= totalSubsteps) {
                // Todos los substeps completados, pasar al siguiente step

                setTimeout(() => {
                    if (activeStep >= stepperData.length - 1) {
                        // Último step completado
                        setAllCompleted(true);
                    } else {
                        setActiveStep(prev => prev + 1);
                        setActiveSubstep(0);
                        setCompletedSubsteps([]);
                    }
                }, 500); // Pequeña pausa antes de pasar al siguiente step
            } else {
                // Pasar al siguiente substep
                setTimeout(() => {
                    setActiveSubstep(prev => prev + 1);
                }, 200); // Pequeña pausa entre substeps
            }
        }, currentSubstep.loadingTime);

        return () => clearTimeout(timer);
    }, [activeStep, activeSubstep, completedSubsteps, allCompleted, animationStarted]);

    // Función para resetear la animación (opcional)
    const resetAnimation = () => {
        setActiveStep(0);
        setActiveSubstep(0);
        setCompletedSubsteps([]);
        setIsProcessing(false);
        setAllCompleted(false);
        setAnimationStarted(false);
    };

    return (
        <div className="w-full">
            {/* Estado inicial - antes de que inicie la animación */}
            {!animationStarted && (
                <div className="text-center py-8">
                    <div className="text-slate-500 text-lg">
                        Ready to create pipeline...
                    </div>
                    <div className="text-slate-400 text-sm mt-2">
                        Waiting for trigger
                    </div>
                </div>
            )}

            {/* Animación - solo se muestra cuando ha iniciado */}
            {animationStarted && (
                <>
                    <div className="flex justify-center lg:justify-center sm:justify-center mt-0 xl:mt-0 sm:mt-5">
                        {stepperData.map((item, index) => {
                            const isCompleted = index < activeStep || allCompleted;
                            const isActive = index === activeStep && !allCompleted;

                            return (
                                <div
                                    key={item.name}
                                    className="flex items-end mr-10 last:mr-0"
                                >
                                    {/* Step Icon */}
                                    <div
                                        className={`
                                            rounded-full overflow-hidden p-2 mr-4 transition-colors duration-300
                                            ${isCompleted
                                                ? "bg-green-600 text-white"
                                                : isActive
                                                    ? "bg-orange-400 text-orange-800"
                                                    : "bg-white text-slate-400"
                                            }
                                        `}
                                    >
                                        {item.icon}
                                    </div>

                                    {/* Step Content */}
                                    <div className="flex flex-col">
                                        <p
                                            className={`text-left text-lg leading-7 transition-colors duration-300 ${isActive
                                                    ? "text-slate-900 font-semibold"
                                                    : isCompleted
                                                        ? "text-green-700 font-semibold"
                                                        : "text-slate-400 font-normal"
                                                }`}
                                        >
                                            {item.name}
                                        </p>

                                        <span
                                            className={`
                                                uppercase text-left block font-semibold text-xs py-1.5 px-2 
                                                border rounded w-fit leading-3 mt-1.5 transition-colors duration-300
                                                ${isCompleted
                                                    ? "text-green-600 bg-green-50 border-green-200"
                                                    : isActive
                                                        ? "text-orange-800 bg-orange-50 border-orange-200"
                                                        : "text-slate-400 bg-white border-slate-400"
                                                }
                                            `}
                                        >
                                            {isCompleted
                                                ? "Completed"
                                                : isActive
                                                    ? "In progress"
                                                    : "Waiting"}
                                        </span>

                                        {/* Loading Circle - Solo para el step activo */}
                                        <div className="mt-2 h-6 flex items-center">
                                            {isActive && isProcessing && (
                                                <LoadingCircle color="orange" />
                                            )}
                                        </div>

                                        {/* Substeps */}
                                        <div className="mt-4 space-y-2 min-h-20">
                                            {isActive && item.substeps.map((substep, subIndex) => {
                                                const isSubstepCompleted = completedSubsteps.includes(subIndex);
                                                const isCurrentSubstep = subIndex === activeSubstep;
                                                const isSubstepProcessing = isCurrentSubstep && isProcessing;

                                                return (
                                                    <div
                                                        key={subIndex}
                                                        className={`
                                                            text-sm flex items-center transition-all duration-300
                                                            ${isSubstepCompleted
                                                                ? "text-green-600"
                                                                : isCurrentSubstep
                                                                    ? "text-orange-600 font-medium"
                                                                    : "text-slate-400"
                                                            }
                                                        `}
                                                    >
                                                        <div
                                                            className={`
                                                                w-2 h-2 rounded-full mr-2 flex-shrink-0 transition-all duration-300
                                                                ${isSubstepCompleted
                                                                    ? "bg-green-500"
                                                                    : isSubstepProcessing
                                                                        ? "bg-orange-400 animate-pulse"
                                                                        : isCurrentSubstep
                                                                            ? "bg-orange-300"
                                                                            : "bg-slate-300"
                                                                }
                                                            `}
                                                        />
                                                        <span className="flex-1">{substep.label}</span>

                                                        {/* Checkmark para substeps completados */}
                                                        {isSubstepCompleted && (
                                                            <svg
                                                                className="w-4 h-4 ml-2 text-green-600"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth="2"
                                                                    d="M5 13l4 4L19 7"
                                                                />
                                                            </svg>
                                                        )}

                                                        {/* Mini loading para el substep activo */}
                                                        {isSubstepProcessing && (
                                                            <div className="ml-2">
                                                                <div className="animate-spin w-3 h-3 border border-orange-400 border-t-transparent rounded-full"></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                            {/* Mostrar substeps completados para steps completados */}
                                            {isCompleted && index < activeStep && (
                                                <div className="text-xs text-green-600 font-medium">
                                                    ✓ All {item.substeps.length} subtasks completed
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Mensaje final */}
                    {allCompleted ? (
                        <div className="mt-8 text-center">
                            <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-lg font-semibold">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                Pipeline run successfully!
                            </div>
                        </div>
                    ) :
                        (
                            <div className="mt-8 text-center">
                                <div className="inline-flex items-center px-4 py-2 text-orange-800 bg-orange-50 border-orange-200 rounded-lg font-semibold">
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Running pipeline... Please wait
                                </div>
                            </div>
                        )}
                </>
            )}
        </div>
    );
};
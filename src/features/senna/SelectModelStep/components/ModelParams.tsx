import React, { useCallback, useEffect, useState } from "react";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import ChartAnimation from "@/components/animations/Chart.json";
import { useToast } from "@/hooks";
import { useMLFlowContext } from '@/contexts/mlFlow/store';

const mockResponse = [
    {
        "name": "AutoReg",
        "key": "autoreg",
        "description": "An autoregressive model that predicts a variable using its own past values",
    },
    {
        "name": "AutoRegX",
        "key": "autoregX",
        "description": "An autoregressive model extended to include exogenous features",
    },
    {
        "name": "SARIMA",
        "key": "sarima",
        "description": "A seasonal ARIMA model that combines autoregression, differencing and moving average components to handle seasonal time series data",
    },
    {
        "name": "SARIMAX",
        "key": "sarimaX",
        "description": "A seasonal ARIMA model with support for exogenous variables",
    },
    {
        "name": "LinearRegression",
        "key": "linearregression",
        "description": "A statistical model that estimates linear relationships between variables",
    },
    {
        "name": "LinearRegressionX",
        "key": "linearregressionX",
        "description": "A linear regression model extended to include exogenous features",
    },
    {
        "name": "OMP",
        "key": "omp",
        "description": "Orthogonal Matching Pursuit for sparse signal recovery",
    },
    {
        "name": "OMPX",
        "key": "ompX",
        "description": "Orthogonal Matching Pursuit extended to include exogenous features",
    },
    {
        "name": "ExtraTrees",
        "key": "extratrees",
        "description": "An ensemble method that builds multiple randomized decision trees",
    },
    {
        "name": "ExtraTreesX",
        "key": "extratreesX",
        "description": "Extra Trees ensemble method extended to include exogenous features",
    },
    {
        "name": "LGBM",
        "key": "lgbm",
        "description": "A gradient boosting framework optimized for efficiency and scalability",
    },
    {
        "name": "LGBMX",
        "key": "lgbmX",
        "description": "LightGBM gradient boosting framework extended to include exogenous features",
    },
    {
        "name": "BayesianRidge",
        "key": "bayesianridge",
        "description": "A Bayesian Ridge regression model",
    },
    {
        "name": "BayesianRidgeX",
        "key": "bayesianridgeX",
        "description": "Bayesian Ridge regression model extended to include exogenous features",
    },
];

interface ModelItem {
  key: string;
  name: string;
  selected: boolean;
}

interface MockResponseItem {
  name: string;
  key: string;
  description: string;
}

const ForecastHorizonandModels: React.FC = () => {
  const { state, updateMLFlow, nextButtonHandler } = useMLFlowContext();
  const { toast } = useToast();

  const [forecastPeriod, setForecastPeriod] = useState<number>(1);
  const [models, setModels] = useState<ModelItem[]>([]); 
  const [loading, setLoading] = useState<boolean>(true);
  const [showMissingModel, setShowMissingModel] = useState<boolean>(false);

  // Fetch models from API
  const fetchModels = useCallback(async () => {
    try {
      const data: MockResponseItem[] = mockResponse;

      const initialModels: ModelItem[] = data.map((m) => ({
        key: m.key,
        name: m.name,
        selected: false,
      }));
      setModels(initialModels);      
    } catch (error) {
      console.error("Error fetching models:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  const handleToggle = (key: string) => {
    setModels((prev) =>
      prev.map((m) => (m.key === key ? { ...m, selected: !m.selected } : m))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedModels = models.filter((m) => m.selected).map((m) => m.key);

    // // Validation: require at least one model
    if (!selectedModels || selectedModels.length === 0) {
      toast({ title: "Select a model to proceed", type: "error" });
      setShowMissingModel(true);
      return;
    }
    setShowMissingModel(false);


    try {
      updateMLFlow({ parameters: { ...state.mlFlow.parameters, models: selectedModels } });
      nextButtonHandler();
    } catch (err) {
      console.error("API error (update forecast/models):", err);
    }
  };

  const increasePeriod = () => setForecastPeriod((p) => p + 1);
  const decreasePeriod = () => setForecastPeriod((p) => (p > 1 ? p - 1 : 1));

  if (loading) {
    return (
      <div className="flex flex-col mt-10 justify-center items-center p-6">
        <DotLottieReact
          data={ChartAnimation}
          // background="transparent"
          speed={1}
          // direction="1"
          loop
          autoplay
          className="w-52 h-52"
        />
        <p className="mt-4 text-[#0F172A] font-semibold font-nunito text-center">
          This might take a few minutes, please don't close your browser.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="space-y-8 max-w-md">
        {/* Forecast Period */}
        <div className="flex space-x-3 items-center gap-[24px]">
          <label className="font-nunito block text-[20px] text-[#0F172A] font-bold ">
            Select Forecast Periods:
          </label>
          <div className="flex items-center border rounded-md w-fit border-[#CBD5E1]">
            <span className="px-6 py-1 text-center">{forecastPeriod}</span>
            <button
              type="button"
              onClick={decreasePeriod}
              className="text-slate-500 px-3 py-1 text-lg font-bold hover:bg-gray-100"
            >
              –
            </button>
            <button
              type="button"
              onClick={increasePeriod}
              className="text-slate-500 px-3 py-1 text-lg font-bold hover:bg-gray-100"
            >
              +
            </button>
          </div>
        </div>

        {/* Models Toggle */}
        <div className="mt-[52px]">
          <h3 className="text-[20px] font-bold mb-3 font-nunito text-[#0F172A] ">
            Select models to evaluate
          </h3>
          <div className="space-y-4 mr-[65px] ml-[100px]">
            {models.map((m: ModelItem) => (
              <div
                key={m.key}
                className="flex items-center justify-between font-nunito"
              >
                <span className="text-gray-700">{m.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggle(m.key)}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition duration-200 ${
                    m.selected ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-200 ${
                      m.selected ? "translate-x-6" : ""
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Hidden submit button */}
        {showMissingModel && (
          <div className="mt-2">
            <p className="text-red-600 font-nunito">Please select a model to proceed</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForecastHorizonandModels;

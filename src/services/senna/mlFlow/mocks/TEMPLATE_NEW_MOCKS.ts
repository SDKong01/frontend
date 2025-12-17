/**
 * PLANTILLA: Cómo crear un nuevo archivo de mocks
 * 
 * Solo necesitas:
 * 1. Importar createMockUtilities y MockRegistry
 * 2. Definir tus mocks
 * 3. Exportar las utilidades con createMockUtilities
 * 
 * ¡No necesitas implementar findMock, registerMock, etc.!
 */

import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";

// ============================================
// 1. Define tus mocks
// ============================================
export const analysisTypeMocks: MockRegistry = {
    // Ejemplo: fetchAnalysisTypes
    "fetchAnalysisTypes": [
        { id: 1, name: "Time Series", type: "forecasting" },
        { id: 2, name: "Classification", type: "classification" },
        { id: 3, name: "Regression", type: "regression" }
    ],

    // Ejemplo: con parámetros
    "fetchAnalysisType:1": {
        id: 1,
        name: "Time Series",
        type: "forecasting",
        description: "Forecast future values based on historical data"
    },

    // Ejemplo: con objeto
    'getAnalysis:{"userId":123}': {
        analyses: [
            { id: 1, name: "Sales Forecast" },
            { id: 2, name: "Customer Churn" }
        ]
    },

    // Mock por defecto (opcional pero recomendado)
    "__DEFAULT__": {
        message: "Mock not found",
        data: []
    }
};

// ============================================
// 2. Exportar utilidades (una sola línea!)
// ============================================
export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(analysisTypeMocks);
export { generateSignature } from "@/utilities/mock_tool";

// ¡Eso es todo! Ya tienes findMock, registerMock y listAvailableMocks funcionando

"use client";

import { useState } from "react";
import { useCubeDesign } from "@/hooks/monza/useCubeDesign";
import { DatabaseColumn } from "@/types/database";
import { CubeDefinition } from "@/types/monza/monza";
import { AlertCircle, ChevronLeft, ChevronRight, Clock, Search } from "lucide-react";

export type AvailableFieldsPanelProps = {
	cubeDefinition: CubeDefinition;
	sourceColumns: DatabaseColumn[];
	filteredColumns: DatabaseColumn[];
	// handleDragStart: (e: React.DragEvent, column: DatabaseColumn) => void;
	isCollapsed?: boolean;
	onToggleCollapse?: () => void;
};

export default function AvailableFieldsPanel(props: AvailableFieldsPanelProps) {
	const {
		cubeDefinition,
		sourceColumns,
		filteredColumns,
		isCollapsed = false,
		onToggleCollapse,
	} = props;

	const {handleDragStart} = useCubeDesign({cubeDefinition, setCubeDefinition: () => {}});
	const [searchTerm, setSearchTerm] = useState<string>("");

	const getCardinalityColor = (cardinality?: string) => {
		if (!cardinality) return "bg-gray-100 text-gray-800 border-gray-200";
		switch (cardinality) {
			case "low":
				return "bg-green-100 text-green-800 border-green-200";
			case "medium":
				return "bg-yellow-100 text-yellow-800 border-yellow-200";
			case "high":
				return "bg-red-100 text-red-800 border-red-200";
			default:
				return "bg-gray-100 text-gray-800 border-gray-200";
		}
	};

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearchTerm(e.target.value);
	};

	const filteredData = filteredColumns.filter((column) =>
		column.name.toLowerCase().includes(searchTerm.toLowerCase())
	);

	return (
		<div className="h-full flex flex-col relative">
				{/* Collapse Toggle Button */}
				{onToggleCollapse && (
					<div className="absolute top-4 left-[-17] z-20">
						<button
							onClick={onToggleCollapse}
							className="p-2 rounded-lg bg-white shadow-md border border-gray-200 hover:bg-gray-50 transition-colors"
							title={isCollapsed ? "Expand panel" : "Collapse panel"}
						>
							{isCollapsed ? (
								<ChevronLeft className="w-4 h-4 text-gray-600" />
							) : (
								<ChevronRight className="w-4 h-4 text-gray-600" />
							)}
						</button>
					</div>
				)}

				{!isCollapsed && (
					<div className="pb-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-t-xl flex-shrink-0 p-6">
						{/* Search Input */}
						<div className="relative mb-4">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-600" />
							<input
								type="text"
								value={searchTerm}
								onChange={handleSearchChange}
								placeholder="Search Fields..."
								className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
							/>
						</div>

						{/* Connection and Table Status */}
						<div className="text-xs space-y-1 bg-teal-50 p-2 rounded border border-teal-200">
							{cubeDefinition.tableName ? (
								<div className="text-gray-600">
									<strong>Table:</strong> {cubeDefinition.tableName}
								</div>
							) : (
								<div className="text-orange-600 font-medium">⚠️ No table selected</div>
							)}
							<div className="text-gray-600">
								<strong>Fields:</strong> {sourceColumns.length} loaded
							</div>
						</div>
					</div>
				)}
				{isCollapsed ? (
					/* Collapsed view - show only icon */
					<div className="flex flex-col items-center justify-center h-full p-2">
						<div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center mb-3 shadow-sm">
							<Search className="w-5 h-5 text-teal-600" onClick={onToggleCollapse} />
						</div>
					</div>
				) : (
					<div className="space-y-2 overflow-y-auto p-4 flex-1 max-h-[calc(100vh-216px)]">
						{filteredColumns.length === 0 && sourceColumns.length === 0 ? (
							<div className="text-center text-gray-500 py-8">
								<AlertCircle className="w-12 h-12 mx-auto text-orange-400 mb-4" />
								<div className="text-sm font-medium mb-2">No Database Fields Available</div>
								<div className="text-xs space-y-1">
									{!cubeDefinition.tableName ? (
										<div className="text-orange-600">⚠️ No table selected for analysis</div>
									) : (
										<div className="text-gray-600">🔄 Analyzing table fields...</div>
									)}
									<div className="text-xs text-gray-500 mt-2">Fields will appear here after connecting to ClickHouse and analyzing a table.</div>
								</div>
							</div>
						) : filteredData.length === 0 ? (
							<div className="text-center text-gray-500 py-8">
								<Search className="w-8 h-8 mx-auto text-gray-400 mb-2" />
								<div className="text-sm">No fields match your search</div>
								<div className="text-xs text-gray-400 mt-1">Try different keywords or clear the search filter</div>
							</div>
						) : (
							filteredData.map(column => (
								<div
									key={column.name}
									draggable={!column.isAnalyzing}
									onDragStart={e => handleDragStart(e, column)}
									className={`p-3 bg-gradient-to-br from-gray-50 to-green-50 border border-teal-200 rounded-lg transition-colors ${column.isAnalyzing ? "opacity-50" : "cursor-grab hover:bg-gradient-to-br hover:from-teal-50 hover:to-green-100 active:cursor-grabbing"
										}`}
								>
									<div className="flex justify-between items-start mb-2">
										<div className="font-medium text-gray-900">{column.name}</div>
										{column.cardinality && <span className={`px-2 py-1 text-xs rounded-full border ${getCardinalityColor(column.cardinality)}`}>{column.cardinality}</span>}
									</div>
									<div className="text-sm text-gray-600 mb-2">{column.type}</div>

									{column.isAnalyzing ? (
										<div className="flex items-center space-x-2 text-teal-600">
											<Clock className="w-3 h-3 animate-spin" />
											<span className="text-xs">Analyzing...</span>
										</div>
									) : column.analysisError ? (
										<div className="flex items-center space-x-2 text-red-600">
											<AlertCircle className="w-3 h-3" />
											<span className="text-xs">{column.analysisError}</span>
										</div>
									) : column.recordCount !== undefined ? (
										<div className="text-xs text-gray-500 space-y-1">
											<div>Records: {column.recordCount.toLocaleString()}</div>
											<div>Unique: {column.uniqueValues?.toLocaleString()}</div>
											<div>Null: {column.nullPercentage}%</div>
											<div className="mt-2 text-xs text-teal-600 bg-teal-50 px-2 py-1 rounded">Drag to add to cube</div>
										</div>
									) : null}
								</div>
							))
						)}
					</div>
				)}
		</div>
	);
}



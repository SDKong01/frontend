/**
 * Enhanced Cube Card Component
 * Displays parsed cube data with rich information from XML parsing
 */

import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Database, Grid3x3, BarChart3, Clock, Eye, Edit, Trash2, Play, Copy, MoreVertical, CalculatorIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface EnhancedCubeCardProps {
  cube: any;
  onEdit?: (cube: any) => void;
  onDelete?: (cubeId: string) => void;
  onDuplicate?: (cube: any) => void;
  onView?: (cube: any) => void;
  onEditInDesigner?: (cube: any) => void;
  onDeploy?: (cube: any) => void;
}

const EnhancedCubeCard: React.FC<EnhancedCubeCardProps> = ({ cube, onEdit, onDelete, onDuplicate, onView, onEditInDesigner, onDeploy }) => {

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="relative group hover:shadow-lg transition-all duration-200 border-gray-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-gray-900 truncate">{cube.name}</CardTitle>
            {cube.description && <CardDescription className="text-sm text-gray-600 mt-1 line-clamp-2">{cube.description || "No description available"}</CardDescription>}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onView && (
                <DropdownMenuItem onClick={() => onView(cube)}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </DropdownMenuItem>
              )}
              {onEditInDesigner && (
                <DropdownMenuItem onClick={() => onEditInDesigner(cube)}>
                  <Play className="h-4 w-4 mr-2" />
                  Edit in Designer
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(cube)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
              )}
              {onDuplicate && (
                <DropdownMenuItem onClick={() => onDuplicate(cube)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
              )}
              {onDeploy && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onDeploy(cube)}>
                    <Database className="h-4 w-4 mr-2" />
                    Deploy to Server
                  </DropdownMenuItem>
                </>
              )}
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onDelete(cube.id)} className="text-red-600 hover:text-red-700">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Status and Metadata */}
        <div className="flex items-center gap-2 mt-2">
          <Badge className={getStatusColor(cube.status || "draft")}>{cube.status || "draft"}</Badge>

          {cube.tableName && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Database className="h-3 w-3" />
              <span>{cube.tableName}</span>
            </div>
          )}

          {cube.metadata?.importedFrom && (
            <Badge variant="outline" className="text-xs">
              {cube.metadata.importedFrom}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        {/* Enhanced Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Grid3x3 className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-gray-900">{cube?.dimensionCount || 0}</span>
            <span className="text-gray-600">Dimensions</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <BarChart3 className="h-4 w-4 text-green-600" />
            <span className="font-medium text-gray-900">{cube?.measureCount || 0}</span>
            <span className="text-gray-600">Measures</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CalculatorIcon className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-gray-900">{cube?.calculatedMembersCount || 0}</span>
            <span className="text-gray-600">Calculated Members</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between items-center pt-4 border-t bg-gray-50">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="h-3 w-3" />
          <span>{cube?.lastModified ? new Date(cube?.lastModified).toLocaleString() : "Unknown"}</span>
        </div>

        <div className="flex gap-2">
          {onView && (
            <Button variant="outline" size="sm" onClick={() => onView(cube)}>
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
          )}
          {onEditInDesigner && (
            <Button variant="default" size="sm" onClick={() => onEditInDesigner(cube)}>
              <Play className="h-4 w-4 mr-1" />
              Edit
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default EnhancedCubeCard;

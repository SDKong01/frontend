"use client";

import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

type ProductType = "Senna" | "Monza" | "Kimball";

const productRolesMap: Record<ProductType, string[]> = {
    Kimball: ["Admin", "Developer"],
    Monza: ["Admin", "Developer"],
    Senna: ["Admin", "Developer"],
};

type RoleSelectorProps = {
    value: string;
    onChange: (value: string) => void;
    product: ProductType;
    disabled?: boolean;
    error?: string;
};

export default function RoleSelector({
    value,
    onChange,
    product,
    disabled = false,
    error = "",
}: RoleSelectorProps) {

    // Get role list for the selected product
    const roles = productRolesMap[product] || [];

    return (
        <div className="space-y-1">
            <Label>Role *</Label>

            <Select value={value} onValueChange={onChange} disabled={disabled}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Role" />
                </SelectTrigger>

                <SelectContent>
                    {roles.map((role) => (
                        <SelectItem
                            key={role}
                            value={`${product} ${role}`}
                        >
                            {product} {role}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <p className="text-xs text-gray-500">
                Select the access level for this ({product})
            </p>
            {error && (
                <p className="text-xs text-red-600 flex items-center"> {error} </p>
            )}
        </div>
    );
}

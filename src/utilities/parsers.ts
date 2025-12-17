export const removeFileExtension = (filename: string): string => {
    if (filename === "dealer_sales.csv") {
        return "dealer_sales_*";
    } else {
        return filename.replace(/\.[^/.]+$/, "");
    }

}

export function toTitleCase(str: string): string {
  return str.replace(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
}
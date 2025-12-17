export const kimball_mainHead = {
  head: "Kimball",
  subHead: "Data Processing",
};

export const kimball_listDatasetsHead = {
  head: "Kimball",
  subHead: "My Catalog",
};

export const dataSource_mainHead = {
  head: "Select Data Source",
  subHead:
    "Choose how you want to input your data. You can browse files, drag and drop, or connect to various database types.",
};

const senna_url = process.env.NEXT_PUBLIC_SENNA_URL || "https://senna-uat.kainam.app";
const kimball_url = process.env.NEXT_PUBLIC_KIMBALL_REDIRECT_URL || "/kimball/dashboard";

export const NAVIGATION_ROUTES = {
  dashboard: "/",
  kimball: kimball_url,
  monza: "/monza/cube-designer",
  senna: senna_url,
  mirador: "/",
};

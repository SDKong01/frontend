/**
 * KIMBALL Platform - Demo Pipeline Data
 * 
 * Realistic demo pipelines based on production ClickHouse tables.
 * Demonstrates the full potential of the KIMBALL platform.
 */

import type { Pipeline } from "./types";

/**
 * Generate realistic demo pipelines
 */
export function generateDemoPipelines(): Pipeline[] {
  const baseDate = new Date("2025-08-25T21:16:05.930799+00:00");
  const now = new Date();

  return [
    // Pipeline 1: Daily Vehicle Sales (UAT)
    {
      id: "daily_vehicles_sales_uat_1724619365930",
      name: "Daily Vehicles Sales (UAT)",
      description: "Comprehensive vehicle sales analysis pipeline with multi-dimensional hierarchies for dealer performance, product categories, and time-based trends",
      connection_config: {
        type: "clickhouse",
        name: "ClickHouse Production",
        config: {
          host: "3.135.214.254",
          port: "8123",
          database: "gold",
          username: "default",
        },
      },
      selected_table: "daily_vehicle_sales",
      columns: [
        { name: "sale_id", type: "String", isMeasure: false, confidence: 100 },
        { name: "sale_date", type: "Date", isMeasure: false, confidence: 100 },
        { name: "dealer_id", type: "String", isMeasure: false, confidence: 100 },
        { name: "dealer_name", type: "String", isMeasure: false, confidence: 100 },
        { name: "dealer_region", type: "String", isMeasure: false, confidence: 100 },
        { name: "vehicle_vin", type: "String", isMeasure: false, confidence: 100 },
        { name: "vehicle_make", type: "String", isMeasure: false, confidence: 95 },
        { name: "vehicle_model", type: "String", isMeasure: false, confidence: 95 },
        { name: "vehicle_year", type: "Int32", isMeasure: false, confidence: 100 },
        { name: "vehicle_category", type: "String", isMeasure: false, confidence: 95 },
        { name: "sale_price", type: "Float64", isMeasure: true, confidence: 100 },
        { name: "cost_price", type: "Float64", isMeasure: true, confidence: 100 },
        { name: "profit_margin", type: "Float64", isMeasure: true, confidence: 100 },
        { name: "quantity", type: "Int32", isMeasure: true, confidence: 100 },
      ],
      transformations: [
        {
          stage: "stage1",
          name: "bronze_to_silver_vehicles",
          description: "Type inference and data cleansing",
          sql: "SELECT * FROM bronze.vehicle_sales WHERE sale_date >= today() - 90",
        },
        {
          stage: "stage2",
          name: "silver_cdc_vehicles",
          description: "Change data capture for current records",
          sql: "CREATE TABLE silver.vehicle_sales_current AS SELECT * FROM silver.vehicle_sales WHERE is_current = 1",
        },
      ],
      erd_tables: [
        { name: "dealer_dim", type: "dimension", columns: ["dealer_id", "dealer_name", "dealer_region"] },
        { name: "vehicle_dim", type: "dimension", columns: ["vehicle_vin", "vehicle_make", "vehicle_model", "vehicle_year"] },
        { name: "sales_fact", type: "fact", columns: ["sale_id", "sale_date", "dealer_id", "vehicle_vin", "sale_price", "quantity"] },
      ],
      hierarchies: [
        {
          name: "Geography",
          caption: "Geographic Hierarchy",
          levels: [
            { name: "Country", column: "country", caption: "Country" },
            { name: "Region", column: "dealer_region", caption: "Region" },
            { name: "Dealer", column: "dealer_name", caption: "Dealer" },
          ],
        },
        {
          name: "Product",
          caption: "Vehicle Product Hierarchy",
          levels: [
            { name: "Category", column: "vehicle_category", caption: "Category" },
            { name: "Make", column: "vehicle_make", caption: "Make" },
            { name: "Model", column: "vehicle_model", caption: "Model" },
            { name: "Year", column: "vehicle_year", caption: "Year" },
          ],
        },
      ],
      deploy_config: {
        cubeName: "daily_vehicle_sales_cube",
        ktableName: "daily_vehicle_sales_k",
        schedule: "daily",
        optimizationScore: 92,
      },
      cube_xml: `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="KIMBALL_GOLD">
  <Cube name="daily_vehicle_sales_cube" caption="Daily Vehicle Sales" cache="true" enabled="true">
    <Description>Enterprise OLAP cube for vehicle sales analysis with geographic and product hierarchies</Description>
    <Table name="daily_vehicle_sales" schema="gold" />
    <Dimensions>
      <Dimension name="Geography" foreignKey="dealer_id">
        <Hierarchy name="Geography" hasAll="true" allMemberName="All Regions">
          <Level name="Region" column="dealer_region" uniqueMembers="true" />
          <Level name="Dealer" column="dealer_name" uniqueMembers="true" />
        </Hierarchy>
      </Dimension>
      <Dimension name="Product" foreignKey="vehicle_vin">
        <Hierarchy name="Product" hasAll="true" allMemberName="All Vehicles">
          <Level name="Make" column="vehicle_make" uniqueMembers="true" />
          <Level name="Model" column="vehicle_model" uniqueMembers="false" />
          <Level name="Year" column="vehicle_year" uniqueMembers="false" />
        </Hierarchy>
      </Dimension>
    </Dimensions>
    <Measures defaultMeasure="TotalRevenue">
      <Measure name="TotalRevenue" column="sale_price" aggregator="sum" datatype="Numeric" formatString="$#,##0.00" />
      <Measure name="TotalCost" column="cost_price" aggregator="sum" datatype="Numeric" formatString="$#,##0.00" />
      <Measure name="TotalProfit" column="profit_margin" aggregator="sum" datatype="Numeric" formatString="$#,##0.00" />
      <Measure name="UnitsSold" column="quantity" aggregator="sum" datatype="Integer" formatString="#,##0" />
      <Measure name="RowCount" aggregator="count" formatString="#,##0" />
    </Measures>
  </Cube>
</Schema>`,
      created_at: baseDate.toISOString(),
      modified_at: "2025-09-07T23:41:27.138478+00:00",
    },

    // Pipeline 2: Daily Vehicle Sales (K-Table format)
    {
      id: "daily_vehicle_sales_k_1725742977241",
      name: "daily_vehicle_sales_k",
      description: "Denormalized K-Table for fast analytical queries across all vehicle sales dimensions",
      connection_config: {
        type: "clickhouse",
        name: "ClickHouse Production",
        config: {
          host: "3.135.214.254",
          port: "8123",
          database: "gold",
          username: "default",
        },
      },
      selected_table: "daily_vehicle_sales",
      columns: [
        { name: "date_key", type: "Int32", isMeasure: false },
        { name: "dealer_key", type: "Int32", isMeasure: false },
        { name: "vehicle_key", type: "Int32", isMeasure: false },
        { name: "sale_amount", type: "Float64", isMeasure: true },
        { name: "cost_amount", type: "Float64", isMeasure: true },
        { name: "profit_amount", type: "Float64", isMeasure: true },
        { name: "units", type: "Int32", isMeasure: true },
        { name: "dealer_name", type: "String", isMeasure: false },
        { name: "dealer_city", type: "String", isMeasure: false },
        { name: "dealer_state", type: "String", isMeasure: false },
        { name: "vehicle_make", type: "String", isMeasure: false },
        { name: "vehicle_model", type: "String", isMeasure: false },
        { name: "vehicle_type", type: "String", isMeasure: false },
      ],
      transformations: [
        {
          stage: "stage3",
          name: "create_dimension_tables",
          description: "Generate dealer and vehicle dimension tables",
        },
        {
          stage: "stage4",
          name: "create_ktable",
          description: "Create denormalized K-Table with all dimensions",
        },
      ],
      erd_tables: [
        { name: "date_dim", type: "dimension" },
        { name: "dealer_dim", type: "dimension" },
        { name: "vehicle_dim", type: "dimension" },
        { name: "sales_fact", type: "fact" },
      ],
      hierarchies: [
        {
          name: "Time",
          levels: [
            { name: "Year", column: "calendar_year" },
            { name: "Quarter", column: "calendar_quarter" },
            { name: "Month", column: "calendar_month" },
          ],
        },
      ],
      deploy_config: {
        cubeName: "vehicle_sales_ktable_cube",
        ktableName: "daily_vehicle_sales_k",
        optimizationScore: 88,
      },
      cube_xml: `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="KIMBALL_GOLD">
  <Cube name="vehicle_sales_ktable_cube">
    <Description>One Big Table cube for simplified vehicle sales queries</Description>
  </Cube>
</Schema>`,
      created_at: "2025-09-09T23:24:29.777229+00:00",
      modified_at: "2025-09-09T23:24:29.777241+00:00",
    },

    // Pipeline 3: Foodmart K-Table
    {
      id: "foodmart_k_1728228100000",
      name: "Foodmart K",
      description: "Classic Foodmart sample database pipeline - retail sales with product, customer, and store dimensions",
      connection_config: {
        type: "clickhouse",
        name: "ClickHouse Production",
        config: {
          host: "3.135.214.254",
          port: "8123",
          database: "gold",
          username: "default",
        },
      },
      selected_table: "foodmart_sales",
      columns: [
        { name: "product_id", type: "Int32", isMeasure: false },
        { name: "customer_id", type: "Int32", isMeasure: false },
        { name: "store_id", type: "Int32", isMeasure: false },
        { name: "time_id", type: "Date", isMeasure: false },
        { name: "unit_sales", type: "Float64", isMeasure: true },
        { name: "store_sales", type: "Float64", isMeasure: true },
        { name: "store_cost", type: "Float64", isMeasure: true },
        { name: "product_name", type: "String", isMeasure: false },
        { name: "product_category", type: "String", isMeasure: false },
        { name: "customer_name", type: "String", isMeasure: false },
        { name: "store_name", type: "String", isMeasure: false },
      ],
      transformations: [],
      erd_tables: [
        { name: "product_dim", type: "dimension" },
        { name: "customer_dim", type: "dimension" },
        { name: "store_dim", type: "dimension" },
        { name: "time_dim", type: "dimension" },
        { name: "sales_fact", type: "fact" },
      ],
      hierarchies: [
        {
          name: "Product",
          levels: [
            { name: "Family", column: "product_family" },
            { name: "Category", column: "product_category" },
            { name: "Product", column: "product_name" },
          ],
        },
        {
          name: "Store",
          levels: [
            { name: "Country", column: "store_country" },
            { name: "State", column: "store_state" },
            { name: "City", column: "store_city" },
            { name: "Store", column: "store_name" },
          ],
        },
      ],
      deploy_config: {
        cubeName: "foodmart_cube",
        ktableName: "foodmart_k",
        optimizationScore: 95,
      },
      cube_xml: `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="FoodMart">
  <Cube name="Sales" cache="true">
    <Description>Foodmart sales cube with product, customer, and store dimensions</Description>
  </Cube>
</Schema>`,
      created_at: "2025-10-06T15:41:40Z",
      modified_at: "2025-10-06T15:41:40Z",
    },

    // Pipeline 4: Customer Analytics Pipeline
    {
      id: "customer_analytics_1727995566641",
      name: "Customer Analytics 360",
      description: "End-to-end customer behavior analytics with RFM segmentation, lifetime value, and churn prediction",
      connection_config: {
        type: "clickhouse",
        name: "ClickHouse Production",
        config: {
          host: "3.135.214.254",
          port: "8123",
          database: "gold",
        },
      },
      selected_table: "customer_transactions",
      columns: [
        { name: "customer_id", type: "String", isMeasure: false },
        { name: "customer_name", type: "String", isMeasure: false },
        { name: "customer_segment", type: "String", isMeasure: false },
        { name: "transaction_date", type: "Date", isMeasure: false },
        { name: "transaction_amount", type: "Float64", isMeasure: true },
        { name: "lifetime_value", type: "Float64", isMeasure: true },
        { name: "recency_days", type: "Int32", isMeasure: true },
        { name: "frequency", type: "Int32", isMeasure: true },
        { name: "monetary_value", type: "Float64", isMeasure: true },
      ],
      transformations: [
        {
          stage: "stage1",
          name: "rfm_calculation",
          description: "Calculate RFM (Recency, Frequency, Monetary) scores",
        },
        {
          stage: "stage2",
          name: "customer_segmentation",
          description: "Segment customers based on RFM scores",
        },
      ],
      erd_tables: [
        { name: "customer_dim", type: "dimension" },
        { name: "segment_dim", type: "dimension" },
        { name: "transaction_fact", type: "fact" },
      ],
      hierarchies: [
        {
          name: "Customer",
          levels: [
            { name: "Segment", column: "customer_segment" },
            { name: "Customer", column: "customer_name" },
          ],
        },
      ],
      deploy_config: {
        cubeName: "customer_analytics_cube",
        ktableName: "customer_analytics_k",
        optimizationScore: 91,
      },
      cube_xml: `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="CustomerAnalytics">
  <Cube name="customer_analytics_cube">
    <Description>Customer 360 analytics with RFM segmentation</Description>
  </Cube>
</Schema>`,
      created_at: "2025-09-17T02:55:66.641709+00:00",
      modified_at: "2025-09-17T02:55:66.641709+00:00",
    },

    // Pipeline 5: Inventory Management
    {
      id: "inventory_management_1726000000000",
      name: "Real-Time Inventory Tracking",
      description: "Real-time inventory levels across warehouses with automated reorder point calculations and stock movement analysis",
      connection_config: {
        type: "clickhouse",
        name: "ClickHouse Production",
        config: {
          host: "3.135.214.254",
          port: "8123",
          database: "gold",
        },
      },
      selected_table: "inventory_levels",
      columns: [
        { name: "warehouse_id", type: "String", isMeasure: false },
        { name: "product_sku", type: "String", isMeasure: false },
        { name: "product_name", type: "String", isMeasure: false },
        { name: "current_stock", type: "Int32", isMeasure: true },
        { name: "reorder_point", type: "Int32", isMeasure: true },
        { name: "max_stock", type: "Int32", isMeasure: true },
        { name: "unit_cost", type: "Float64", isMeasure: true },
        { name: "total_value", type: "Float64", isMeasure: true },
      ],
      transformations: [
        {
          stage: "stage1",
          name: "inventory_snapshot",
          description: "Daily inventory snapshot with calculated fields",
        },
      ],
      erd_tables: [
        { name: "warehouse_dim", type: "dimension" },
        { name: "product_dim", type: "dimension" },
        { name: "inventory_fact", type: "fact" },
      ],
      hierarchies: [
        {
          name: "Location",
          levels: [
            { name: "Region", column: "warehouse_region" },
            { name: "Warehouse", column: "warehouse_name" },
          ],
        },
      ],
      deploy_config: {
        cubeName: "inventory_cube",
        ktableName: "inventory_k",
        optimizationScore: 87,
      },
      cube_xml: `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="Inventory">
  <Cube name="inventory_cube">
    <Description>Real-time inventory tracking and management</Description>
  </Cube>
</Schema>`,
      created_at: "2025-09-11T18:29:07.832589+00:00",
      modified_at: "2025-09-11T18:29:07.832601+00:00",
    },

    // Pipeline 6: Financial Performance
    {
      id: "financial_performance_1728500000000",
      name: "Financial Performance Dashboard",
      description: "Executive financial dashboard with P&L analysis, budget variance, and departmental cost tracking",
      connection_config: {
        type: "clickhouse",
        name: "ClickHouse Production",
        config: {
          host: "3.135.214.254",
          port: "8123",
          database: "gold",
        },
      },
      selected_table: "financial_transactions",
      columns: [
        { name: "account_id", type: "String", isMeasure: false },
        { name: "department_id", type: "String", isMeasure: false },
        { name: "transaction_date", type: "Date", isMeasure: false },
        { name: "actual_amount", type: "Float64", isMeasure: true },
        { name: "budget_amount", type: "Float64", isMeasure: true },
        { name: "variance", type: "Float64", isMeasure: true },
      ],
      transformations: [],
      erd_tables: [
        { name: "account_dim", type: "dimension" },
        { name: "department_dim", type: "dimension" },
        { name: "financial_fact", type: "fact" },
      ],
      hierarchies: [
        {
          name: "Account",
          levels: [
            { name: "Category", column: "account_category" },
            { name: "SubCategory", column: "account_subcategory" },
            { name: "Account", column: "account_name" },
          ],
        },
      ],
      deploy_config: {
        cubeName: "financial_cube",
        ktableName: "financial_k",
        optimizationScore: 94,
      },
      cube_xml: `<?xml version="1.0" encoding="UTF-8"?>
<Schema name="Finance">
  <Cube name="financial_cube">
    <Description>Financial performance with budget variance analysis</Description>
  </Cube>
</Schema>`,
      created_at: now.toISOString(),
      modified_at: now.toISOString(),
    },
  ];
}

/**
 * Load demo pipelines into storage
 */
export async function loadDemoPipelines(storage: { importPipelines: (pipelines: Pipeline[]) => Promise<void> }): Promise<void> {
  const demos = generateDemoPipelines();
  await storage.importPipelines(demos);
}


"""
Comprehensive Pivot Table Tests - All Possible Scenarios
Tests all combinations of rows, columns, and values
Uses dynamic field detection from UI
"""
import pytest
import time
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.support.ui import Select
from selenium.common.exceptions import TimeoutException, NoSuchElementException
from itertools import combinations


class TestPivotTableAllScenarios:
    """Test all possible pivot table configurations"""
    
    def setup_method(self):
        """Setup before each test"""
        self.available_dimensions = []
        self.available_measures = []
        self.available_members = []
    
    def get_available_fields(self, driver, wait):
        """Dynamically fetch available fields from the UI"""
        # Wait for fields container to be present
        fields_container = wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, '[data-testid="available-fields-container"]'))
        )
        
        # Get all field items
        field_items = driver.find_elements(By.CSS_SELECTOR, '.field-item[data-field-type]')
        
        dimensions = []
        measures = []
        members = []
        
        for field in field_items:
            field_name = field.get_attribute('data-field-name')
            field_type = field.get_attribute('data-field-type')
            
            if field_type == 'dimension':
                dimensions.append(field_name)
            elif field_type == 'measure':
                measures.append(field_name)
            elif field_type == 'member':
                members.append(field_name)
        
        self.available_dimensions = dimensions
        self.available_measures = measures
        self.available_members = members
        
        print(f"✓ Found {len(dimensions)} dimensions: {dimensions[:5]}{'...' if len(dimensions) > 5 else ''}")
        print(f"✓ Found {len(measures)} measures: {measures[:5]}{'...' if len(measures) > 5 else ''}")
        if members:
            print(f"✓ Found {len(members)} calculated members: {members[:3]}{'...' if len(members) > 3 else ''}")
        
        return {
            'dimensions': dimensions,
            'measures': measures,
            'members': members
        }
    
    def select_cube(self, driver, wait, cube_name="Vehicles Sales Data"):
        """Helper to select a cube - waits for cube API to load"""
        # Wait for page to fully load - look for the cube dropdown container
        print(f"Waiting for cube dropdown to load...")
        
        # Wait for cube dropdown button - this is inside .cube-dropdown-container
        cube_dropdown_button = wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, '.cube-dropdown-container button'))
        )
        
        # Wait until the button text changes from just "Select Cube" 
        # indicating that cubes have been loaded from API
        # Check if cubes are loading or loaded
        time.sleep(2)  # Give API time to respond
        
        # Wait for the dropdown to be clickable (API has responded)
        wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, '.cube-dropdown-container button'))
        )
        
        print(f"✓ Cube dropdown found and ready")
        
        # Click the dropdown to open it
        cube_dropdown_button.click()
        # time.sleep(1)
        
        # Wait for the dropdown menu to be visible
        # wait.until(
        #     EC.visibility_of_element_located((By.CSS_SELECTOR, '.cube-dropdown-container .absolute.top-full'))
        # )
        
        # Wait for cube option to be available and clickable
        # The cube name appears in a div with font-medium class
        cube_option = wait.until(
            EC.element_to_be_clickable((By.XPATH, f"//div[contains(@class, 'font-medium')]//div[text()='{cube_name}'] | //div[contains(@class, 'font-medium') and text()='{cube_name}']"))
        )
        print(f"✓ Found cube: {cube_name}")
        cube_option.click()
        
        # Wait for fields to load after cube selection
        try:
            wait.until(
                EC.invisibility_of_element_located((By.XPATH, "//p[contains(text(), 'Loading fields')]"))
            )
        except TimeoutException:
            print("No 'Loading fields' message found, continuing...")
        
        time.sleep(2)
        print(f"✓ Cube selected successfully")
    
    def drag_field_to_area(self, driver, field_name, target_area):
        """Helper to drag a field to a drop zone"""
        actions = ActionChains(driver)
        
        # Find the field in the available fields list
        field = driver.find_element(By.XPATH, f"//div[contains(@class, 'field-item')]//span[text()='{field_name}']/..")
        
        # Map area names to their label text
        area_labels = {
            'filters': 'Point of View',
            'values': 'Values',
            'rows': 'Rows',
            'columns': 'Columns'
        }
        
        label_text = area_labels.get(target_area, target_area.capitalize())
        
        # Find the target drop zone by finding the label first, then the drop zone
        # The structure is: Label -> FieldDropZone div with class 'field-drop-zone'
        target = driver.find_element(By.XPATH, f"//label[text()='{label_text}']/ancestor::div[contains(@class, 'space-y-3')]//div[contains(@class, 'field-drop-zone')]")
        
        print(f"Dragging '{field_name}' to '{target_area}'")
        
        # Perform drag and drop
        actions.drag_and_drop(field, target).perform()
        time.sleep(1)
    
    def run_report(self, driver, wait):
        """Helper to run the report and verify execution"""
        # Find the Run Report button
        run_button = wait.until(
            EC.presence_of_element_located((By.XPATH, "//button[contains(., 'Run Report')]"))
        )
        
        # Scroll to the button to ensure it's in view
        driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", run_button)
        time.sleep(0.5)
        
        # Click using JavaScript to avoid interception issues
        driver.execute_script("arguments[0].click();", run_button)
        print("✓ Report execution started")
        
        # Wait for loading to complete
        try:
            wait.until(
                EC.invisibility_of_element_located((By.XPATH, "//span[contains(text(), 'Generating')]"))
            )
        except TimeoutException:
            print("No 'Generating' indicator found")
            pass
        
        time.sleep(3)
        
        # Check for error messages after report execution
        error_messages = driver.find_elements(By.XPATH, 
            "//*[contains(@class, 'error') or contains(@class, 'alert-danger') or contains(text(), 'Error') or contains(text(), 'Failed')]")
        
        if error_messages:
            visible_errors = [msg for msg in error_messages if msg.is_displayed()]
            if visible_errors:
                error_text = visible_errors[0].text
                print(f"✗ Error detected after report execution: {error_text}")
                raise AssertionError(f"Report execution failed with error: {error_text}")
        
        # Check if we're still on the results tab or if there was an issue
        try:
            # Verify that either a table or a meaningful result is present
            driver.find_element(By.CSS_SELECTOR, 'table')
            print("✓ Report execution completed successfully")
        except NoSuchElementException:
            # Check if there's a "no data" or informational message
            info_messages = driver.find_elements(By.XPATH, 
                "//*[contains(text(), 'No data') or contains(text(), 'empty') or contains(text(), 'No results')]")
            
            if info_messages:
                print(f"⚠ Report returned no data")
            else:
                print(f"⚠ Warning: No table found after report execution")
    
    def check_data_availability(self, driver):
        """Check if data is available in the pivot table"""
        try:
            table = driver.find_element(By.CSS_SELECTOR, 'table')
            data_cells = table.find_elements(By.TAG_NAME, 'td')
            
            if len(data_cells) == 0:
                return False, "No data cells found"
            
            cells_with_data = [cell for cell in data_cells if cell.text.strip()]
            if len(cells_with_data) == 0:
                return False, "All data cells are empty"
            
            return True, f"{len(cells_with_data)} cells with data"
        except NoSuchElementException:
            return False, "No table found"
    
    def verify_pivot_table_rendered(self, driver):
        """Verify pivot table is rendered with actual data"""
        table = driver.find_element(By.CSS_SELECTOR, 'table')
        assert table.is_displayed(), "Pivot table should be visible"
        
        # Check if table has data rows (not just headers)
        rows = table.find_elements(By.TAG_NAME, 'tr')
        assert len(rows) > 0, "Table should have at least header row"
        
        # Check if there are data cells (td elements)
        data_cells = table.find_elements(By.TAG_NAME, 'td')
        
        # If no data cells, check for "No data" or error message
        if len(data_cells) == 0:
            # Look for no data message
            no_data_messages = driver.find_elements(By.XPATH, 
                "//*[contains(text(), 'No data') or contains(text(), 'No results') or contains(text(), 'Empty')]")
            
            if no_data_messages:
                print(f"⚠ Warning: Table rendered but shows 'No data' message")
                raise AssertionError("Pivot table has no data - possible query returned empty result set")
            else:
                print(f"⚠ Warning: Table has no data cells")
                raise AssertionError("Pivot table rendered but contains no data cells")
        
        # Verify data cells have content
        cells_with_data = [cell for cell in data_cells if cell.text.strip()]
        if len(cells_with_data) == 0:
            print(f"⚠ Warning: All data cells are empty")
            raise AssertionError("Pivot table has data cells but all are empty")
        
        print(f"✓ Pivot table verified: {len(rows)} rows, {len(data_cells)} data cells, {len(cells_with_data)} with data")
        
        return table
    
    # Test Case 1: Single Row & Single Value (MOST COMMON)
    @pytest.mark.pivot_table
    @pytest.mark.smoke
    @pytest.mark.dynamic
    def test_single_row_single_value(self, driver, wait, report_studio_url):
        """Test: 1 Row dimension + 1 Value measure"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        
        # Get available fields dynamically
        fields = self.get_available_fields(driver, wait)
        
        # Check if we have required fields
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use first available dimension and measure
        dimension = fields['dimensions'][0]
        measure = fields['measures'][0]
        
        print(f"Using dimension: {dimension}, measure: {measure}")
        
        # Drag dimension to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        
        # Drag measure to Values
        self.drag_field_to_area(driver, measure, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table structure
        table = self.verify_pivot_table_rendered(driver)
        
        # Check headers - should have Row Labels and measure name
        headers = table.find_elements(By.TAG_NAME, 'th')
        header_texts = [h.text for h in headers]
        print(f"Table headers: {header_texts}")
        
        # Verify the table has row labels and value column
        assert 'Row Labels' in header_texts or dimension in header_texts, "Should have row labels"
        assert measure in header_texts or any(measure in h for h in header_texts), f"Should have {measure} column"
        
        # Check data rows exist
        rows = table.find_elements(By.TAG_NAME, 'tr')
        assert len(rows) > 1, "Should have at least header and one data row"
        
        print("✓ Single Row + Single Value test passed")
    
    # Test Case 2: Single Column & Single Value
    @pytest.mark.pivot_table
    @pytest.mark.dynamic
    def test_single_column_single_value(self, driver, wait, report_studio_url):
        """Test: 1 Column dimension + 1 Value measure"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        
        # Get available fields dynamically
        fields = self.get_available_fields(driver, wait)
        
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][1] if len(fields['dimensions']) > 1 else fields['dimensions'][0]
        measure = fields['measures'][0]
        
        print(f"Using dimension: {dimension}, measure: {measure}")
        
        # Drag dimension to Columns
        self.drag_field_to_area(driver, dimension, 'columns')
        
        # Drag measure to Values
        self.drag_field_to_area(driver, measure, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        # Check that columns are created
        headers = table.find_elements(By.TAG_NAME, 'th')
        assert len(headers) > 0, "Should have column headers"
        
        print("✓ Single Column + Single Value test passed")
    
    # Test Case 3: Single Row & Single Column & Single Value
    @pytest.mark.pivot_table
    @pytest.mark.smoke
    def test_single_row_single_column_single_value(self, driver, wait, report_studio_url):
        """Test: 1 Row + 1 Column + 1 Value"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][0] if len(fields['dimensions']) > 0 else 'Vehicles'
        dimension2 = fields['dimensions'][1] if len(fields['dimensions']) > 1 else 'Calendar'
        measure = fields['measures'][0]

        # Drag Vehicles to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        
        # Drag Year to Columns
        self.drag_field_to_area(driver, dimension2, 'columns')
        
        # Drag Sales to Values
        self.drag_field_to_area(driver, measure, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        # Should have a classic pivot table structure
        rows = table.find_elements(By.TAG_NAME, 'tr')
        assert len(rows) >= 2, "Should have headers and data"
        
        print("✓ Single Row + Single Column + Single Value test passed")
    
    # Test Case 4: Multiple Rows & Single Value
    @pytest.mark.pivot_table
    @pytest.mark.dynamic
    def test_multiple_rows_single_value(self, driver, wait, report_studio_url):
        """Test: Multiple Row dimensions + 1 Value"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        
        # Get available fields dynamically
        fields = self.get_available_fields(driver, wait)
        
        if len(fields['dimensions']) < 2 or not fields['measures']:
            pytest.skip("Need at least 2 dimensions and 1 measure for testing")
        
        # Use first two available dimensions
        dim1 = fields['dimensions'][0]
        dim2 = fields['dimensions'][1]
        measure = fields['measures'][0]
        
        print(f"Using dimensions: {dim1}, {dim2}, measure: {measure}")
        
        # Drag multiple dimensions to Rows
        self.drag_field_to_area(driver, dim1, 'rows')
        self.drag_field_to_area(driver, dim2, 'rows')
        
        # Drag measure to Values
        self.drag_field_to_area(driver, measure, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        # Should show hierarchical structure
        rows = table.find_elements(By.TAG_NAME, 'tr')
        assert len(rows) > 1, "Should have data rows"
        
        print("✓ Multiple Rows + Single Value test passed")
    
    # Test Case 5: Single Row & Multiple Values
    @pytest.mark.pivot_table
    @pytest.mark.dynamic
    def test_single_row_multiple_values(self, driver, wait, report_studio_url):
        """Test: 1 Row dimension + Multiple Value measures"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        
        # Get available fields dynamically
        fields = self.get_available_fields(driver, wait)
        
        if not fields['dimensions'] or len(fields['measures']) < 2:
            pytest.skip("Need at least 1 dimension and 2 measures for testing")
        
        dimension = fields['dimensions'][0]
        measure1 = fields['measures'][0]
        measure2 = fields['measures'][1]
        
        print(f"Using dimension: {dimension}, measures: {measure1}, {measure2}")
        
        # Drag dimension to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        
        # Drag multiple measures to Values
        self.drag_field_to_area(driver, measure1, 'values')
        self.drag_field_to_area(driver, measure2, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        # Should have columns for both measures
        headers = table.find_elements(By.TAG_NAME, 'th')
        header_texts = [h.text for h in headers]
        
        # Verify multiple value columns exist
        cells = table.find_elements(By.TAG_NAME, 'td')
        assert len(cells) > 0, "Should have data cells"
        
        print("✓ Single Row + Multiple Values test passed")
    
    # Test Case 6: Multiple Columns & Single Value
    def test_multiple_columns_single_value(self, driver, wait, report_studio_url):
        """Test: Multiple Column dimensions + 1 Value"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        
        # Drag multiple dimensions to Columns
        self.drag_field_to_area(driver, 'Calendar', 'columns')
        self.drag_field_to_area(driver, 'Geography', 'columns')
        
        # Drag Sales to Values
        self.drag_field_to_area(driver, 'Sales Revenue', 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        # Should have nested column headers
        headers = table.find_elements(By.TAG_NAME, 'th')
        assert len(headers) > 0, "Should have column headers"
        
        print("✓ Multiple Columns + Single Value test passed")
    
    # Test Case 7: Single Column & Multiple Values
    def test_single_column_multiple_values(self, driver, wait, report_studio_url):
        """Test: 1 Column dimension + Multiple Value measures"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][0] if len(fields['dimensions']) > 0 else 'Calendar'
        measure = fields['measures'][0]
        measure2 = fields['measures'][1]
        measure3 = fields['measures'][2]

        # Drag Year to Columns
        self.drag_field_to_area(driver, dimension, 'columns')
        
        # Drag multiple measures to Values
        self.drag_field_to_area(driver, measure, 'values')
        if len(fields['measures']) > 1:
            self.drag_field_to_area(driver, measure2, 'values')
        if len(fields['measures']) > 2:
            self.drag_field_to_area(driver, measure3, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        print("✓ Single Column + Multiple Values test passed")
    
    # Test Case 8: Multiple Rows & Multiple Columns & Single Value
    def test_multiple_rows_multiple_columns_single_value(self, driver, wait, report_studio_url):
        """Test: Multiple Rows + Multiple Columns + 1 Value"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][0] if len(fields['dimensions']) > 0 else 'Vehicles'
        dimension2 = fields['dimensions'][1] if len(fields['dimensions']) > 1 else 'Calendar'
        dimension3 = fields['dimensions'][2] if len(fields['dimensions']) > 2 else 'Geography'
        dimension4 = fields['dimensions'][3] if len(fields['dimensions']) > 3 else 'Dealer'
        measure = fields['measures'][0]
        
        # Drag multiple dimensions to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        self.drag_field_to_area(driver, dimension2, 'rows')
        
        # Drag multiple dimensions to Columns
        self.drag_field_to_area(driver, dimension3, 'columns')
        self.drag_field_to_area(driver, dimension4, 'columns')
        
        # Drag measure to Values
        self.drag_field_to_area(driver, measure, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        print("✓ Multiple Rows + Multiple Columns + Single Value test passed")
    
    # Test Case 9: Multiple Rows & Single Column & Multiple Values
    def test_multiple_rows_single_column_multiple_values(self, driver, wait, report_studio_url):
        """Test: Multiple Rows + 1 Column + Multiple Values"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][0] if len(fields['dimensions']) > 0 else 'Vehicles'
        dimension2 = fields['dimensions'][1] if len(fields['dimensions']) > 1 else 'Calendar'
        dimension3 = fields['dimensions'][2] if len(fields['dimensions']) > 2 else 'Geography'
        measure = fields['measures'][0]
        # Drag multiple dimensions to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        self.drag_field_to_area(driver, dimension2, 'rows')
        
        # Drag Year to Columns
        self.drag_field_to_area(driver, dimension3, 'columns')
        
        # Drag multiple measures to Values
        self.drag_field_to_area(driver, measure, 'values')
        if len(fields['measures']) > 1:
            self.drag_field_to_area(driver, fields['measures'][1], 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        print("✓ Multiple Rows + Single Column + Multiple Values test passed")
    
    # Test Case 10: Complete Matrix - Multiple Everything
    def test_complete_matrix_multiple_all(self, driver, wait, report_studio_url):
        """Test: Multiple Rows + Multiple Columns + Multiple Values"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][0] if len(fields['dimensions']) > 0 else 'Vehicles'
        dimension2 = fields['dimensions'][1] if len(fields['dimensions']) > 1 else 'Calendar'
        dimension3 = fields['dimensions'][2] if len(fields['dimensions']) > 2 else 'Geography'
        dimension4 = fields['dimensions'][3] if len(fields['dimensions']) > 3 else 'Dealer'
        measure = fields['measures'][0]
        measure2 = fields['measures'][1] if len(fields['measures']) > 1 else 'Avg'
        measure3 = fields['measures'][2] if len(fields['measures']) > 2 else 'Row Count'

        # Drag multiple dimensions to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        self.drag_field_to_area(driver, dimension2, 'rows')
        
        # Drag multiple dimensions to Columns
        self.drag_field_to_area(driver, dimension3, 'columns')
        self.drag_field_to_area(driver, dimension4, 'columns')
        
        # Drag multiple measures to Values
        self.drag_field_to_area(driver, measure, 'values')
        if len(fields['measures']) > 1:
            self.drag_field_to_area(driver, measure2, 'values')
        if len(fields['measures']) > 2:
            self.drag_field_to_area(driver, measure3, 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        # This creates the most complex pivot structure
        rows = table.find_elements(By.TAG_NAME, 'tr')
        assert len(rows) > 2, "Should have complex structure"
        
        print("✓ Complete Matrix test passed")
    
    # Test Case 11: Only Values (No Rows, No Columns) - Should Show Grand Totals
    @pytest.mark.dynamic
    def test_only_values_no_dimensions(self, driver, wait, report_studio_url):
        """Test: Only Value measures, no dimensions - should show grand totals/aggregates"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        
        if len(fields['measures']) < 2:
            pytest.skip("Need at least 2 measures")
        
        # Only drag measures to Values (no dimensions)
        # This IS valid - should show grand totals
        self.drag_field_to_area(driver, fields['measures'][0], 'values')
        self.drag_field_to_area(driver, fields['measures'][1], 'values')
        
        print(f"Testing with ONLY values: {fields['measures'][0]}, {fields['measures'][1]}")
        
        # Run report - should work because we have values
        self.run_report(driver, wait)
        
        # Verify table rendered - should show grand totals only
        table = self.verify_pivot_table_rendered(driver)
        
        # Should have a simple table with just aggregated values
        rows = table.find_elements(By.TAG_NAME, 'tr')
        print(f"Grand totals table: {len(rows)} rows")
        
        print("✓ Only Values (Grand Totals) test passed")
    
    # Test Case 12: Single Row with Filter & Single Value
    # def test_single_row_with_filter_single_value(self, driver, wait, report_studio_url):
    #     """Test: Filter + 1 Row + 1 Value"""
    #     driver.get(report_studio_url)
        
    #     self.select_cube(driver, wait)
        
    #     # Drag Region to Filters (Point of View)
    #     self.drag_field_to_area(driver, 'Dealer', 'filters')
        
    #     # Filter dialog should appear - handle it
    #     time.sleep(1)
    #     try:
    #         # Select some filter values
    #         filter_checkboxes = driver.find_elements(By.CSS_SELECTOR, 'input[type="checkbox"]')
    #         if len(filter_checkboxes) > 0:
    #             filter_checkboxes[0].click()
            
    #         # Click Apply
    #         apply_btn = driver.find_element(By.XPATH, "//button[contains(., 'Apply')]")
    #         apply_btn.click()
    #         time.sleep(0.5)
    #     except NoSuchElementException:
    #         pass
        
    #     # Drag Dealer to Rows
    #     self.drag_field_to_area(driver, 'Dealer', 'rows')
        
    #     # Drag Sales to Values
    #     self.drag_field_to_area(driver, 'Sales Revenue', 'values')
        
    #     # Run report
    #     self.run_report(driver, wait)
        
    #     # Verify table rendered
    #     table = self.verify_pivot_table_rendered(driver)
        
    #     print("✓ Single Row with Filter + Single Value test passed")
    
    # Test Case 13: Three Rows & Three Columns & Three Values (Maximum Complexity)
    def test_maximum_complexity(self, driver, wait, report_studio_url):
        """Test: Maximum complexity - 3 Rows + 3 Columns + 3 Values"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Use second dimension if available, otherwise first
        dimension = fields['dimensions'][0] if len(fields['dimensions']) > 0 else 'Dealer'
        dimension2 = fields['dimensions'][1] if len(fields['dimensions']) > 1 else 'Calendar'
        dimension3 = fields['dimensions'][2] if len(fields['dimensions']) > 2 else 'Geography'
        dimension4 = fields['dimensions'][3] if len(fields['dimensions']) > 3 else 'Vehicles'
        measure = fields['measures'][0]
        # Drag 3 dimensions to Rows
        self.drag_field_to_area(driver, dimension, 'rows')
        self.drag_field_to_area(driver, dimension2, 'rows')
        self.drag_field_to_area(driver, dimension3, 'rows')
        
        # Drag 3 dimensions to Columns
        # self.drag_field_to_area(driver, 'Geography', 'columns')
        self.drag_field_to_area(driver, dimension4, 'columns')
        # Note: Add more columns if available in your cube
        
        # Drag 3 measures to Values
        self.drag_field_to_area(driver, measure, 'values')
        if len(fields['measures']) > 1:
            self.drag_field_to_area(driver,  fields['measures'][1], 'values')
        if len(fields['measures']) > 2:
            self.drag_field_to_area(driver, fields['measures'][2], 'values')
        
        # Run report
        self.run_report(driver, wait)
        
        # Verify table rendered
        table = self.verify_pivot_table_rendered(driver)
        
        print("✓ Maximum Complexity test passed")
    
    # Test Case 14: Empty Configuration - No Values (Should Prevent Execution)
    @pytest.mark.ui
    def test_empty_configuration_no_values_disabled(self, driver, wait, report_studio_url):
        """Test: No values selected - Run button should be disabled"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        
        # Try to run report without any values (no measures)
        run_button = wait.until(
            EC.presence_of_element_located((By.XPATH, "//button[contains(., 'Run Report')]"))
        )
        
        # Button should be disabled without values
        is_disabled = run_button.get_attribute('disabled')
        is_enabled = run_button.is_enabled()
        
        print(f"Run button - disabled attribute: {is_disabled}, enabled: {is_enabled}")
        
        # Assert button is disabled (cannot run without values)
        assert is_disabled or not is_enabled, "Run button MUST be disabled when no values are selected"
        
        print("✓ Validation passed: Cannot run report without values")
    
    # Test Case 15: Only Rows, No Values (Should Prevent Execution)
    @pytest.mark.ui
    def test_only_rows_no_values_disabled(self, driver, wait, report_studio_url):
        """Test: Only rows, no values - Run button should be disabled"""
        driver.get(report_studio_url)
        
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        
        if not fields['dimensions']:
            pytest.skip("No dimensions available")
        
        # Drag dimension to Rows but NO values
        self.drag_field_to_area(driver, fields['dimensions'][0], 'rows')
        
        # Check if Run button is disabled
        run_button = wait.until(
            EC.presence_of_element_located((By.XPATH, "//button[contains(., 'Run Report')]"))
        )
        
        is_disabled = run_button.get_attribute('disabled')
        is_enabled = run_button.is_enabled()
        
        print(f"With only rows - disabled attribute: {is_disabled}, enabled: {is_enabled}")
        
        # Button should still be disabled without values
        assert is_disabled or not is_enabled, "Run button MUST be disabled when no values are selected (even with rows)"
        
        print("✓ Validation passed: Cannot run report with rows but no values")
    
    # Test Case 16: Save Report - Full Flow
    @pytest.mark.save_load
    @pytest.mark.smoke
    @pytest.mark.dynamic
    def test_save_report_full_flow(self, driver, wait, report_studio_url):
        """Test: Complete Save Report flow with cube selection"""
        driver.get(report_studio_url)
        
        # Step 1: Select cube
        self.select_cube(driver, wait)
        fields = self.get_available_fields(driver, wait)
        
        if not fields['dimensions'] or not fields['measures']:
            pytest.skip("No dimensions or measures available for testing")
        
        # Step 2: Configure a simple report
        print("Configuring report...")
        self.drag_field_to_area(driver, fields['dimensions'][0], 'rows')
        self.drag_field_to_area(driver, fields['measures'][0], 'values')
        
        # Step 3: Run the report first
        print("Running report...")
        self.run_report(driver, wait)
        self.verify_pivot_table_rendered(driver)
        
        # Step 4: Click Save Report button
        print("Clicking Save Report button...")
        save_button = wait.until(
            EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Save Report')]"))
        )
        
        # Verify button is now enabled (cube is selected)
        assert save_button.is_enabled(), "Save Report button should be enabled after cube selection"
        
        save_button.click()
        
        # Step 5: Wait for Save Report dialog to open
        print("Waiting for Save Report dialog...")
        try:
            dialog = wait.until(
                EC.visibility_of_element_located((By.XPATH, "//div[contains(@role, 'dialog') or contains(@class, 'dialog')]//h2[contains(., 'Save Report')] | //div[contains(@class, 'modal')]//h2[contains(., 'Save Report')]"))
            )
            print("✓ Save Report dialog opened")
        except TimeoutException:
            # Alternative: Look for any dialog or modal
            dialog = wait.until(
                EC.visibility_of_element_located((By.XPATH, "//input[@placeholder='Enter report name...' or contains(@placeholder, 'report name')]"))
            )
            print("✓ Save Report dialog opened (alternative detection)")
        
        # Step 6: Fill in Report Name
        report_name = f"Test_Report_{int(time.time())}"
        print(f"Entering report name: {report_name}")
        
        # Wait for input to be present
        report_name_input = wait.until(
            EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Enter report name...' or contains(@placeholder, 'report name') or @name='reportName']"))
        )
        
        # Scroll into view
        driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", report_name_input)
        time.sleep(0.5)
        
        # Use JavaScript to set value (most reliable method)
        driver.execute_script("arguments[0].value = arguments[1];", report_name_input, report_name)
        
        # Trigger input event for React to detect the change
        driver.execute_script("arguments[0].dispatchEvent(new Event('input', { bubbles: true }));", report_name_input)
        driver.execute_script("arguments[0].dispatchEvent(new Event('change', { bubbles: true }));", report_name_input)
        
        # Step 7: Verify Report Name is required
        assert report_name_input.get_attribute('value') == report_name, "Report name should be entered"
        print(f"✓ Report name entered: {report_name}")
        
        # Step 8: Optionally fill Description
        try:
            description_input = wait.until(
                EC.presence_of_element_located((By.XPATH, "//textarea[contains(@placeholder, 'Describe') or @name='description']"))
            )
            driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", description_input)
            time.sleep(0.3)
            
            # Use JavaScript to set value
            description_text = "Automated test report created by Selenium"
            driver.execute_script("arguments[0].value = arguments[1];", description_input, description_text)
            driver.execute_script("arguments[0].dispatchEvent(new Event('input', { bubbles: true }));", description_input)
            driver.execute_script("arguments[0].dispatchEvent(new Event('change', { bubbles: true }));", description_input)
            print("✓ Description added")
        except (NoSuchElementException, TimeoutException):
            print("Description field not found or optional")
        
        # Step 9: Verify Cube name is displayed (read-only)
        try:
            cube_field = driver.find_element(By.XPATH, "//input[@value='Vehicles Sales Data'] | //div[contains(text(), 'Vehicles Sales Data')]")
            print(f"✓ Cube name displayed: {cube_field.get_attribute('value') or cube_field.text}")
        except NoSuchElementException:
            print("Cube name field not found")
        
        # Step 10: Verify Report Configuration is shown
        try:
            config_section = driver.find_element(By.XPATH, "//*[contains(text(), 'Report Configuration')]")
            print("✓ Report Configuration section found")
            
            # Check if it shows the configured fields
            rows_info = driver.find_element(By.XPATH, "//*[contains(text(), 'Rows')]/following-sibling::*")
            values_info = driver.find_element(By.XPATH, "//*[contains(text(), 'Values')]/following-sibling::*")
            
            print(f"  - Rows: {rows_info.text}")
            print(f"  - Values: {values_info.text}")
        except NoSuchElementException:
            print("Report Configuration section not found")
        
        # Step 11: Click Save button in dialog
        print("Clicking Save button in dialog...")
        
        # Find all buttons in the dialog to debug
        all_buttons = driver.find_elements(By.XPATH, "//div[contains(@role, 'dialog')]//button")
        print(f"Found {len(all_buttons)} buttons in dialog:")
        for idx, btn in enumerate(all_buttons):
            print(f"  Button {idx}: '{btn.text}'")
        
        # Look for Save button specifically inside the dialog
        # Try multiple selectors to find the correct Save button
        try:
            # Try 1: Look for button with exact text "Save Report" inside dialog footer/actions
            save_report_button = wait.until(
                EC.element_to_be_clickable((By.XPATH, "//div[contains(@role, 'dialog')]//div[contains(@class, 'dialog-footer') or contains(@class, 'modal-footer') or contains(@class, 'actions')]//button[contains(., 'Save Report')]"))
            )
            print("✓ Found Save button in dialog footer")
        except TimeoutException:
            try:
                # Try 2: Look for any button with "Save Report" text inside dialog (not Cancel)
                save_report_button = driver.find_element(By.XPATH, "//div[contains(@role, 'dialog')]//button[contains(., 'Save Report') and not(contains(., 'Cancel'))]")
                print("✓ Found Save button (alternative method)")
            except NoSuchElementException:
                # Try 3: Look for button by type or specific attributes
                save_report_button = driver.find_element(By.XPATH, "//div[contains(@role, 'dialog')]//button[@type='submit' or contains(@class, 'primary') or contains(@class, 'save')]")
                print("✓ Found Save button by type/class")
        
        # Scroll into view
        driver.execute_script("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", save_report_button)
        time.sleep(0.5)
        
        print(f"Clicking button with text: '{save_report_button.text}'")
        
        # Click using JavaScript for reliability
        driver.execute_script("arguments[0].click();", save_report_button)
        
        # Step 12: Wait for success message or dialog to close
        print("Waiting for save to complete...")
        time.sleep(2)
        
        # Check for success indicators
        save_successful = False
        
        try:
            # Check for success message/toast
            success_message = wait.until(
                EC.presence_of_element_located((By.XPATH, "//*[contains(translate(text(), 'SUCCESS', 'success'), 'success') or contains(translate(text(), 'SAVED', 'saved'), 'saved') or contains(text(), 'Successfully')]"))
            )
            print(f"✓ Success message found: {success_message.text}")
            save_successful = True
        except TimeoutException:
            print("No success message found, checking if dialog closed...")
            
            # Verify dialog closed (indicates save was successful)
            time.sleep(1)
            dialogs = driver.find_elements(By.XPATH, "//div[contains(@role, 'dialog')]//input[@placeholder='Enter report name...' or contains(@placeholder, 'report name')]")
            if len(dialogs) == 0:
                print("✓ Dialog closed successfully")
                save_successful = True
            else:
                print("✗ Dialog still open - save may have failed")
                
                # Check for error messages
                errors = driver.find_elements(By.XPATH, "//*[contains(@class, 'error') or contains(text(), 'error') or contains(text(), 'Error') or contains(text(), 'required') or contains(text(), 'Required')]")
                if errors:
                    error_text = errors[0].text
                    print(f"✗ Error found: {error_text}")
                    raise AssertionError(f"Save failed with error: {error_text}")
        
        # Final assertion
        assert save_successful, "Save operation did not complete successfully"
        print(f"✓ Save Report test passed - Report '{report_name}' saved successfully")
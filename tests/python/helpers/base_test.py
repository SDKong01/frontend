"""
Base Test Class with shared helper methods for all Report Studio tests
Includes validation for business rules like "values required to run report"
"""
import time
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.action_chains import ActionChains
from selenium.common.exceptions import TimeoutException, NoSuchElementException


class BaseReportTest:
    """Base test class with common helper methods"""
    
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
        time.sleep(1)
        
        # Wait for the dropdown menu to be visible
        wait.until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, '.cube-dropdown-container .absolute.top-full'))
        )
        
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
    
    def verify_run_button_state(self, driver, wait, should_be_enabled=True):
        """
        Verify Run Report button state based on business rules
        Rule: At least one value (measure) must be selected to enable Run button
        
        Args:
            should_be_enabled: True if button should be enabled (has values), False otherwise
        """
        run_button = wait.until(
            EC.presence_of_element_located((By.XPATH, "//button[contains(., 'Run Report')]"))
        )
        
        is_disabled = run_button.get_attribute('disabled')
        is_enabled = run_button.is_enabled()
        
        print(f"Run button state - disabled attr: {is_disabled}, enabled: {is_enabled}")
        
        if should_be_enabled:
            assert is_enabled and not is_disabled, "Run button should be ENABLED when values are present"
        else:
            assert not is_enabled or is_disabled, "Run button should be DISABLED when no values are present"
        
        return run_button
    
    def run_report(self, driver, wait):
        """Helper to run the report and verify execution"""
        # Find the Run Report button
        run_button = wait.until(
            EC.presence_of_element_located((By.XPATH, "//button[contains(., 'Run Report')]"))
        )
        
        # Verify button is enabled (should have values)
        is_enabled = run_button.is_enabled()
        is_disabled = run_button.get_attribute('disabled')
        
        if not is_enabled or is_disabled:
            raise AssertionError("Cannot run report: Run button is disabled (likely no values selected)")
        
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


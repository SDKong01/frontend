"""
Pytest configuration and fixtures for Report Studio tests
Feature-based test organization with detailed reporting
"""
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
import time
import os
import json
from datetime import datetime

# Optional Playwright import
try:
    from playwright.sync_api import sync_playwright
    PLAYWRIGHT_AVAILABLE = True
except ImportError:
    PLAYWRIGHT_AVAILABLE = False


# Configuration
BASE_URL = os.getenv('TEST_BASE_URL', 'http://localhost:3000')
HEADLESS = os.getenv('HEADLESS', 'false').lower() == 'true'
TIMEOUT = 30

# Test results tracking
test_results = {
    'total': 0,
    'passed': 0,
    'failed': 0,
    'skipped': 0,
    'features': {},
    'failures': []
}


def pytest_configure(config):
    """Register custom markers"""
    config.addinivalue_line("markers", "pivot_table: Pivot table functionality tests")
    config.addinivalue_line("markers", "charts: Chart generation and visualization tests")
    config.addinivalue_line("markers", "filters: Filter and point of view tests")
    config.addinivalue_line("markers", "export: Export functionality tests (Excel, PDF, etc.)")
    config.addinivalue_line("markers", "drill_down: Drill-down and drill-through tests")
    config.addinivalue_line("markers", "save_load: Save and load report tests")
    config.addinivalue_line("markers", "performance: Performance and load tests")
    config.addinivalue_line("markers", "ui: UI interaction and usability tests")
    config.addinivalue_line("markers", "dynamic: Dynamic field-based tests")
    config.addinivalue_line("markers", "smoke: Smoke tests for critical functionality")


@pytest.fixture(scope="session")
def selenium_driver():
    """Selenium WebDriver fixture"""
    chrome_options = Options()
    if HEADLESS:
        chrome_options.add_argument('--headless')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--window-size=1920,1080')
    
    driver = webdriver.Chrome(options=chrome_options)
    driver.implicitly_wait(10)
    
    yield driver
    
    driver.quit()


@pytest.fixture(scope="function")
def driver(selenium_driver):
    """Function-scoped driver that resets between tests"""
    selenium_driver.delete_all_cookies()
    yield selenium_driver


@pytest.fixture(scope="session")
def playwright_browser():
    """Playwright browser fixture (requires playwright to be installed)"""
    if not PLAYWRIGHT_AVAILABLE:
        pytest.skip("Playwright not installed")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=HEADLESS)
        yield browser
        browser.close()


@pytest.fixture(scope="function")
def page(playwright_browser):
    """Playwright page fixture (requires playwright to be installed)"""
    if not PLAYWRIGHT_AVAILABLE:
        pytest.skip("Playwright not installed")
    
    context = playwright_browser.new_context(viewport={'width': 1920, 'height': 1080})
    page = context.new_page()
    yield page
    page.close()
    context.close()


@pytest.fixture
def wait(driver):
    """WebDriverWait fixture"""
    return WebDriverWait(driver, TIMEOUT)


@pytest.fixture
def base_url():
    """Base URL fixture"""
    return BASE_URL


@pytest.fixture
def report_studio_url(base_url):
    """Report Studio URL"""
    return f"{base_url}/monza/report-studio"


@pytest.fixture
def report_catalog_url(base_url):
    """Report Catalog URL"""
    return f"{base_url}/monza/report-catalog"


# Helper fixtures for common test data
@pytest.fixture
def sample_cube_name():
    """Sample cube name for testing"""
    return "Vehicles Sales Data"


@pytest.fixture
def sample_fields():
    """Sample fields configuration"""
    return {
        'dimensions': ['Vehicles', 'Calendar', 'Geography', 'Dealer'],
        'measures': ['Sales Revenue', 'Avg', 'Row Count']
    }


@pytest.fixture
def single_row_single_value_config():
    """Configuration for single row & single value test"""
    return {
        'rows': ['Vehicles'],
        'columns': [],
        'values': ['Sales Revenue']
    }


@pytest.fixture
def single_column_single_value_config():
    """Configuration for single column & single value test"""
    return {
        'rows': [],
        'columns': ['Calendar'],
        'values': ['Sales Revenue']
    }


@pytest.fixture
def multi_dimension_config():
    """Configuration for multiple dimensions test"""
    return {
        'rows': ['Vehicles', 'Geography'],
        'columns': ['Calendar', 'Dealer'],
        'values': ['Sales Revenue', 'Avg']
    }


# Cleanup fixture
@pytest.fixture(autouse=True)
def cleanup_after_test():
    """Cleanup after each test"""
    yield
    # Add cleanup logic here if needed
    time.sleep(0.5)  # Small delay to ensure UI stabilizes


# Screenshot on failure and result tracking
@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """Take screenshot on test failure and track results"""
    outcome = yield
    report = outcome.get_result()
    
    if report.when == 'call':
        # Track test results
        test_results['total'] += 1
        
        # Get feature markers
        features = [mark.name for mark in item.iter_markers() 
                   if mark.name in ['pivot_table', 'charts', 'filters', 'export', 
                                   'drill_down', 'save_load', 'performance', 'ui', 'dynamic', 'smoke']]
        feature = features[0] if features else 'uncategorized'
        
        if feature not in test_results['features']:
            test_results['features'][feature] = {'total': 0, 'passed': 0, 'failed': 0, 'skipped': 0}
        
        test_results['features'][feature]['total'] += 1
        
        if report.passed:
            test_results['passed'] += 1
            test_results['features'][feature]['passed'] += 1
        elif report.failed:
            test_results['failed'] += 1
            test_results['features'][feature]['failed'] += 1
            
            # Capture failure details
            failure_info = {
                'test_name': item.name,
                'feature': feature,
                'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                'error': str(report.longrepr)[:500] if report.longrepr else "Unknown error",
                'duration': report.duration,
                'screenshot': None
            }
            
            # Get the driver from the test and take screenshot
            if 'driver' in item.funcargs:
                driver = item.funcargs['driver']
                timestamp = time.strftime("%Y%m%d-%H%M%S")
                screenshot_dir = 'screenshots'
                os.makedirs(screenshot_dir, exist_ok=True)
                screenshot_path = f"{screenshot_dir}/{item.name}_{timestamp}.png"
                driver.save_screenshot(screenshot_path)
                failure_info['screenshot'] = screenshot_path
                print(f"\nScreenshot saved: {screenshot_path}")
            
            test_results['failures'].append(failure_info)
        elif report.skipped:
            test_results['skipped'] += 1
            test_results['features'][feature]['skipped'] += 1


def pytest_sessionfinish(session, exitstatus):
    """Generate test summary report after all tests complete"""
    print("\n" + "="*80)
    print("TEST EXECUTION SUMMARY")
    print("="*80)
    
    print(f"\nOverall Results:")
    print(f"  Total Tests: {test_results['total']}")
    print(f"  ✓ Passed: {test_results['passed']}")
    print(f"  ✗ Failed: {test_results['failed']}")
    print(f"  ⊘ Skipped: {test_results['skipped']}")
    
    if test_results['total'] > 0:
        pass_rate = (test_results['passed'] / test_results['total']) * 100
        print(f"  Success Rate: {pass_rate:.1f}%")
    
    # Feature-wise breakdown
    if test_results['features']:
        print(f"\nResults by Feature:")
        for feature, stats in sorted(test_results['features'].items()):
            print(f"\n  {feature.upper().replace('_', ' ')}:")
            print(f"    Total: {stats['total']}")
            print(f"    ✓ Passed: {stats['passed']}")
            print(f"    ✗ Failed: {stats['failed']}")
            if stats['skipped'] > 0:
                print(f"    ⊘ Skipped: {stats['skipped']}")
            if stats['total'] > 0:
                feature_pass_rate = (stats['passed'] / stats['total']) * 100
                print(f"    Success Rate: {feature_pass_rate:.1f}%")
    
    # Failure details
    if test_results['failures']:
        print(f"\n{'='*80}")
        print(f"FAILURE DETAILS ({len(test_results['failures'])} failures)")
        print("="*80)
        
        for i, failure in enumerate(test_results['failures'], 1):
            print(f"\n{i}. {failure['test_name']}")
            print(f"   Feature: {failure['feature']}")
            print(f"   Time: {failure['timestamp']}")
            print(f"   Duration: {failure['duration']:.2f}s")
            print(f"   Error: {failure['error'][:200]}...")
            if failure['screenshot']:
                print(f"   Screenshot: {failure['screenshot']}")
    
    # Save detailed JSON report
    report_dir = 'results'
    os.makedirs(report_dir, exist_ok=True)
    report_path = f"{report_dir}/test_results_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    
    with open(report_path, 'w') as f:
        json.dump(test_results, f, indent=2)
    
    print(f"\n{'='*80}")
    print(f"Detailed report saved: {report_path}")
    print("="*80 + "\n")


# Complete Testing Guide - Kainam Test Framework

## 🎯 Quick Commands

```bash
# List all available options
python run_tests.py --list

# Run ALL tests (all products)
python run_tests.py

# Run all Monza tests
python run_tests.py --product monza

# Run specific Monza feature
python run_tests.py --product monza --feature report-studio
python run_tests.py --product monza --feature report_catalog

# Run by marker (cross-product)
python run_tests.py --marker smoke
python run_tests.py --marker dynamic

# Using pytest directly
pytest products/monza/
pytest products/monza/report-studio/
pytest -m smoke
```

## 📁 Structure

```
tests/python/
├── products/
│   └── monza/                          # Product
│       ├── pivot_table/               # Feature (all pivot tests)
│       │   ├── test_all_scenarios.py  # 16 tests
│       │   ├── test_filters.py        # 8 tests
│       ├── report_catalog/            # Feature
│       │   └── test_report_catalog.py # 15 tests
│       └── cube_builder/              # Feature (future)
│
├── helpers/
│   └── base_test.py                   # Shared test methods
│
├── results/                            # Test results (git-ignored)
│   ├── test_report.html               # HTML report
│   └── test_results_*.json            # JSON results
│
├── screenshots/                        # Failure screenshots
├── conftest.py                         # Pytest config
├── pytest.ini                          # Settings
├── requirements.txt                    # Dependencies
└── run_tests.py                        # Test runner
```

## 🎯 Business Rules

### Rule 1: Values Required
**At least ONE value (measure) must be selected to run a report**

✅ Valid:
```python
self.drag_field_to_area(driver, 'Dealer', 'rows')
self.drag_field_to_area(driver, 'Sales', 'values')  # Required!
self.run_report(driver, wait)
```

❌ Invalid (button disabled):
```python
self.drag_field_to_area(driver, 'Dealer', 'rows')
# No values added - Run button will be disabled
```

### Rule 2: Data Validation
Every report execution checks for actual data:

```python
self.run_report(driver, wait)
table = self.verify_pivot_table_rendered(driver)  # Checks data exists
```

## 📊 Test Results

After running tests:

### Console Output
```
TEST EXECUTION SUMMARY
================================================================================
Overall Results:
  Total Tests: 63
  ✓ Passed: 60
  ✗ Failed: 2  
  ⊘ Skipped: 1
  Success Rate: 95.2%

Results by Feature:

  PIVOT TABLE:
    Total: 48
    ✓ Passed: 46
    ✗ Failed: 2
    Success Rate: 95.8%

  SAVE LOAD:
    Total: 15
    ✓ Passed: 14
    ✗ Failed: 0
    Success Rate: 100.0%

FAILURE DETAILS (2 failures)
1. test_multiple_filters
   Feature: pivot_table
   Duration: 8.34s
   Error: Assertion Error...
   Screenshot: screenshots/test_multiple_filters_20251208-143045.png
```

### HTML Report
Open `results/test_report.html` in browser

### JSON Report
```json
{
  "total": 63,
  "passed": 60,
  "failed": 2,
  "features": {
    "pivot_table": {
      "total": 48,
      "passed": 46,
      "failed": 2
    }
  },
  "failures": [...]
}
```
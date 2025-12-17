#!/usr/bin/env python3
"""
Feature-Based Test Runner for Report Studio
Hierarchical test organization: Product > Feature > Tests
Supports running by product (monza), feature (pivot_table), or all tests
"""

import subprocess
import sys
import argparse
from pathlib import Path

# Product/Feature hierarchy
PRODUCTS = {
    'monza': {
        'name': 'Monza Report Studio',
        'features': {
            'report-studio': 'Pivot table tests (basic, filters, formatting, insights)',
            'report_catalog': 'Report management (save, load, share)',
            'cube_builder': 'Cube creation and management'
        }
    },
    # Future products
    'kimball': {
        'name': 'Kimball Module',
        'features': {}
    }
}

# Test markers
MARKERS = {
    'pivot_table': 'Pivot table functionality tests',
    'charts': 'Chart generation and visualization tests',
    'filters': 'Filter and point of view tests',
    'export': 'Export functionality tests',
    'drill_down': 'Drill-down and drill-through tests',
    'save_load': 'Save and load report tests',
    'performance': 'Performance and load tests',
    'ui': 'UI interaction tests',
    'dynamic': 'Dynamic field-based tests',
    'smoke': 'Smoke tests for critical functionality'
}


def run_tests(product=None, feature=None, marker=None, verbose=False, report=True):
    """
    Run tests by product, feature, marker, or all tests
    
    Args:
        product: Product name (e.g., 'monza', 'kimball')
        feature: Feature name (e.g., 'pivot_table', 'report_catalog')
        marker: Test marker (e.g., 'smoke', 'dynamic')
        verbose: Show verbose output
        report: Generate HTML report
    """
    cmd = ['python', '-m', 'pytest']
    
    # Determine test path and description
    if product and feature:
        # Run specific feature within product
        if product not in PRODUCTS:
            print(f"Error: Unknown product '{product}'")
            print(f"Available products: {', '.join(PRODUCTS.keys())}")
            return 1
        if feature not in PRODUCTS[product]['features']:
            print(f"Error: Unknown feature '{feature}' for product '{product}'")
            print(f"Available features: {', '.join(PRODUCTS[product]['features'].keys())}")
            return 1
        
        test_path = f"products/{product}/{feature}/"
        description = f"{PRODUCTS[product]['name']} - {PRODUCTS[product]['features'][feature]}"
        
    elif product:
        # Run all tests for a product
        if product not in PRODUCTS:
            print(f"Error: Unknown product '{product}'")
            print(f"Available products: {', '.join(PRODUCTS.keys())}")
            return 1
        
        test_path = f"products/{product}/"
        description = f"ALL {PRODUCTS[product]['name']} tests"
        
    elif marker:
        # Run tests by marker
        if marker not in MARKERS:
            print(f"Error: Unknown marker '{marker}'")
            print(f"Available markers: {', '.join(MARKERS.keys())}")
            return 1
        
        test_path = "products/"
        description = MARKERS[marker]
        cmd.extend(['-m', marker])
        
    else:
        # Run all tests
        test_path = "products/"
        description = "ALL tests across all products"
    
    print(f"\n{'='*70}")
    print(f"Running: {description}")
    print(f"{'='*70}\n")
    
    # Add options
    if verbose:
        cmd.append('-vv')
    else:
        cmd.append('-v')
    
    if report:
        cmd.extend(['--html=results/test_report.html', '--self-contained-html'])
    
    # Add test path
    cmd.append(test_path)
    
    # Run tests
    result = subprocess.run(cmd, cwd=Path(__file__).parent)
    
    return result.returncode


def list_options():
    """List all available products, features, and markers"""
    print("\n" + "="*70)
    print("AVAILABLE TEST OPTIONS")
    print("="*70)
    
    print("\n📦 PRODUCTS:")
    for product, info in PRODUCTS.items():
        print(f"  {product:15} - {info['name']}")
        if info['features']:
            for feature, desc in info['features'].items():
                print(f"    └─ {feature:13} - {desc}")
    
    print("\n🏷️  TEST MARKERS:")
    for marker, description in MARKERS.items():
        print(f"  {marker:15} - {description}")
    
    print("\n" + "="*70)
    print("USAGE EXAMPLES:")
    print("="*70)
    print("  python run_tests.py")
    print("    → Run ALL tests")
    print()
    print("  python run_tests.py --product monza")
    print("    → Run all Monza tests")
    print()
    print("  python run_tests.py --product monza --feature pivot_table")
    print("    → Run only Monza pivot table tests")
    print()
    print("  python run_tests.py --marker smoke")
    print("    → Run only smoke tests (across all products)")
    print()
    print("  python run_tests.py --marker dynamic")
    print("    → Run only dynamic field tests")
    print("="*70 + "\n")


def main():
    parser = argparse.ArgumentParser(
        description='Hierarchical test runner for Kainam products',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python run_tests.py
  python run_tests.py --product monza
  python run_tests.py --product monza --feature pivot_table
  python run_tests.py --marker smoke
        """
    )
    
    parser.add_argument(
        '--product', '-p',
        help='Run all tests for a specific product (e.g., monza, kimball)'
    )
    
    parser.add_argument(
        '--feature', '-f',
        help='Run tests for a specific feature within a product (requires --product)'
    )
    
    parser.add_argument(
        '--marker', '-m',
        choices=list(MARKERS.keys()),
        help='Run tests with a specific marker (e.g., smoke, dynamic)'
    )
    
    parser.add_argument(
        '--list', '-l',
        action='store_true',
        help='List all available products, features, and markers'
    )
    
    parser.add_argument(
        '--verbose', '-v',
        action='store_true',
        help='Show verbose output'
    )
    
    parser.add_argument(
        '--no-report',
        action='store_true',
        help='Skip HTML report generation'
    )
    
    args = parser.parse_args()
    
    if args.list:
        list_options()
        return 0
    
    # Validate feature requires product
    if args.feature and not args.product:
        print("Error: --feature requires --product to be specified")
        print("Example: python run_tests.py --product monza --feature pivot_table")
        return 1
    
    return run_tests(
        product=args.product,
        feature=args.feature,
        marker=args.marker,
        verbose=args.verbose,
        report=not args.no_report
    )


if __name__ == '__main__':
    sys.exit(main())

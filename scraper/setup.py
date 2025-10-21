#!/usr/bin/env python3
"""
Setup script for the Competitive Exam Question Scraper
"""
import os
import sys
import subprocess
import platform
from pathlib import Path

def check_python_version():
    """Check if Python version is compatible."""
    min_version = (3, 8)
    current_version = sys.version_info[:2]
    
    if current_version < min_version:
        print(f"❌ Python {min_version[0]}.{min_version[1]}+ required. Current: {current_version[0]}.{current_version[1]}")
        return False
    
    print(f"✅ Python {current_version[0]}.{current_version[1]} detected")
    return True

def install_dependencies():
    """Install required Python packages."""
    print("📦 Installing dependencies...")
    
    requirements_file = Path(__file__).parent / "requirements.txt"
    
    if not requirements_file.exists():
        print("❌ requirements.txt not found!")
        return False
    
    try:
        # Upgrade pip first
        subprocess.check_call([sys.executable, "-m", "pip", "install", "--upgrade", "pip"])
        
        # Install requirements
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", str(requirements_file)])
        
        print("✅ Dependencies installed successfully")
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False

def check_chrome():
    """Check if Chrome browser is available."""
    print("🔍 Checking for Chrome browser...")
    
    system = platform.system().lower()
    chrome_commands = {
        'windows': ['chrome.exe', 'chrome'],
        'darwin': ['google-chrome', 'chrome'],  # macOS
        'linux': ['google-chrome', 'chrome', 'chromium']
    }
    
    commands = chrome_commands.get(system, ['google-chrome', 'chrome'])
    
    for cmd in commands:
        try:
            subprocess.check_call([cmd, "--version"], 
                                stdout=subprocess.DEVNULL, 
                                stderr=subprocess.DEVNULL)
            print("✅ Chrome browser found")
            return True
        except (subprocess.CalledProcessError, FileNotFoundError):
            continue
    
    print("⚠️ Chrome browser not found. Please install Google Chrome for Selenium WebDriver.")
    return False

def create_directories():
    """Create necessary directories."""
    print("📁 Creating directories...")
    
    base_dir = Path(__file__).parent
    directories = ["data", "data/csv", "logs"]
    
    for directory in directories:
        dir_path = base_dir / directory
        dir_path.mkdir(exist_ok=True)
        print(f"   Created: {dir_path}")
    
    print("✅ Directories created")

def test_installation():
    """Test if installation works."""
    print("🧪 Testing installation...")
    
    try:
        # Test imports
        import requests
        import bs4
        import pandas as pd
        
        # Test optional imports
        try:
            import selenium
            print("✅ Selenium available")
        except ImportError:
            print("⚠️ Selenium not available")
        
        try:
            import PyPDF2
            import pdfplumber
            import fitz  # PyMuPDF
            print("✅ PDF processing libraries available")
        except ImportError:
            print("⚠️ Some PDF libraries not available")
        
        print("✅ Core libraries imported successfully")
        return True
        
    except ImportError as e:
        print(f"❌ Import test failed: {e}")
        return False

def run_quick_test():
    """Run a quick functionality test."""
    print("🚀 Running quick functionality test...")
    
    try:
        # Add current directory to path
        sys.path.insert(0, str(Path(__file__).parent))
        
        # Test basic imports
        from config import WEBSITES
        from utils import clean_text, get_random_user_agent
        
        # Test utility functions
        test_text = "  This   is   a   test  "
        cleaned = clean_text(test_text)
        if cleaned != "This is a test":
            print("❌ Text cleaning test failed")
            return False
        
        user_agent = get_random_user_agent()
        if not user_agent or len(user_agent) < 20:
            print("❌ User agent generation test failed")
            return False
        
        if len(WEBSITES) != 5:
            print("❌ Website configuration test failed")
            return False
        
        print("✅ Functionality test passed")
        return True
        
    except Exception as e:
        print(f"❌ Functionality test failed: {e}")
        return False

def print_usage_instructions():
    """Print usage instructions."""
    instructions = """
🎉 Installation completed successfully!

📋 Quick Start:
   
   1. List available websites:
      python main.py --list
   
   2. Interactive mode (recommended):
      python main.py --interactive
   
   3. Scrape a specific website:
      python main.py --website upsc --max-pdfs 5
   
   4. Scrape all websites:
      python main.py --all --max-pdfs 10

📚 Documentation:
   - Read README.md for detailed instructions
   - Check logs/scraper.log for debugging
   - CSV files will be saved in data/csv/

⚠️ Important Notes:
   - Start with small PDF counts (5-10) for testing
   - Use --verbose flag for detailed logging
   - Respect website terms of service
   - Be patient - PDF processing takes time

🆘 If you encounter issues:
   1. Check logs/scraper.log
   2. Ensure stable internet connection
   3. Try reducing --max-pdfs parameter
   4. Read troubleshooting section in README.md
"""
    print(instructions)

def main():
    """Main setup function."""
    print("🔧 Setting up Competitive Exam Question Scraper...")
    print("=" * 60)
    
    # Check Python version
    if not check_python_version():
        sys.exit(1)
    
    # Create directories
    create_directories()
    
    # Install dependencies
    if not install_dependencies():
        print("❌ Setup failed during dependency installation")
        sys.exit(1)
    
    # Check Chrome
    check_chrome()
    
    # Test installation
    if not test_installation():
        print("❌ Installation test failed")
        sys.exit(1)
    
    # Run functionality test
    if not run_quick_test():
        print("❌ Functionality test failed")
        sys.exit(1)
    
    print("=" * 60)
    print("✅ Setup completed successfully!")
    
    # Print usage instructions
    print_usage_instructions()

if __name__ == "__main__":
    main()
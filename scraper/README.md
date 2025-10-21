# Competitive Exam Question Papers Scraper

A comprehensive Python web scraper designed to extract previous year question papers from major competitive exam websites in India.

## 🎯 Supported Websites

- **UPSC** (Union Public Service Commission) - https://www.upsc.gov.in
- **SSC** (Staff Selection Commission) - https://ssc.nic.in  
- **IBPS** (Institute of Banking Personnel Selection) - https://www.ibps.in
- **SBI** Careers - https://www.sbi.co.in/web/careers
- **RBI** Opportunities - https://opportunities.rbi.org.in

## 🚀 Features

- **Multi-source scraping**: Extracts from all major competitive exam boards
- **PDF processing**: Downloads and extracts text from PDF question papers
- **Intelligent parsing**: Automatically identifies questions, options, and answers
- **Structured output**: Saves data in CSV format ready for database import
- **Asynchronous processing**: Faster scraping with concurrent requests
- **Error handling**: Robust retry mechanisms and failure recovery
- **Progress tracking**: Real-time progress updates and statistics
- **Configurable**: Easily customizable for different exam patterns

## 📋 Prerequisites

### Python Version
- Python 3.8 or higher

### System Requirements
- Chrome browser (for Selenium WebDriver)
- At least 4GB RAM recommended
- Stable internet connection

### Dependencies
Install all dependencies using:

```bash
pip install -r requirements.txt
```

Key dependencies include:
- `requests`, `beautifulsoup4` - Web scraping
- `selenium`, `webdriver-manager` - Dynamic content handling
- `pandas` - Data processing
- `PyPDF2`, `pdfplumber`, `PyMuPDF` - PDF text extraction
- `aiohttp` - Asynchronous HTTP requests

## 🛠 Installation

1. **Clone or download** the scraper to your desired directory:
   ```bash
   cd C:\Users\PC\Documents\Projects\StudentsMCQ\scraper
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Verify installation**:
   ```bash
   python main.py --list
   ```

## 🎮 Usage

### Interactive Mode (Recommended)
```bash
python main.py --interactive
```
This launches an interactive menu where you can:
- Choose which website(s) to scrape
- Set the number of PDFs to process
- Monitor progress in real-time

### Command Line Usage

#### Scrape a single website:
```bash
python main.py --website upsc --max-pdfs 10
python main.py --website ssc --max-pdfs 5
python main.py --website ibps --max-pdfs 15
```

#### Scrape all websites:
```bash
python main.py --all --max-pdfs 20
```

#### Use asynchronous scraping (faster):
```bash
python main.py --all --async --max-pdfs 10
```

#### List available websites:
```bash
python main.py --list
```

### Command Line Arguments

| Argument | Description | Example |
|----------|-------------|---------|
| `--interactive, -i` | Run in interactive mode | `python main.py -i` |
| `--website, -w` | Scrape specific website | `python main.py -w upsc` |
| `--all, -a` | Scrape all websites | `python main.py -a` |
| `--max-pdfs, -m` | Max PDFs per website (default: 20) | `python main.py -w ssc -m 10` |
| `--async` | Use asynchronous scraping | `python main.py --all --async` |
| `--verbose, -v` | Enable detailed logging | `python main.py -w upsc -v` |
| `--list, -l` | List available websites | `python main.py -l` |

## 📊 Output Format

The scraper generates CSV files with the following structure:

| Column | Description | Example |
|--------|-------------|---------|
| `id` | Unique question identifier | `abc123def456` |
| `exam_board` | Exam conducting body | `UPSC`, `SSC`, `IBPS` |
| `exam_type` | Type of examination | `CIVIL_SERVICES`, `CGL` |
| `exam_name` | Full exam name | `Civil Services Preliminary Examination` |
| `year` | Examination year | `2023`, `2022` |
| `subject` | Subject category | `mathematics`, `english`, `reasoning` |
| `section` | Paper section | `Section A`, `Part I` |
| `question_number` | Question sequence number | `1`, `2`, `3` |
| `question_text` | The question statement | `What is the capital of India?` |
| `option_a` | First option | `New Delhi` |
| `option_b` | Second option | `Mumbai` |
| `option_c` | Third option | `Kolkata` |
| `option_d` | Fourth option | `Chennai` |
| `option_e` | Fifth option (if applicable) | `Bangalore` |
| `correct_answer` | Correct answer key | `A`, `B`, `C`, `D`, `E` |
| `explanation` | Answer explanation (if available) | `New Delhi is the capital...` |
| `difficulty_level` | Question difficulty | `Easy`, `Medium`, `Hard` |
| `topic` | Specific topic/chapter | `Indian Geography` |
| `marks` | Marks for correct answer | `1`, `2` |
| `negative_marks` | Marks deducted for wrong answer | `0.25`, `0.5` |
| `source_url` | Original PDF URL | `https://...` |
| `scraped_at` | Timestamp of scraping | `2024-01-15T10:30:00` |

## 📁 Directory Structure

```
scraper/
├── main.py              # Main execution script
├── config.py            # Configuration settings
├── web_scraper.py       # Web scraping logic
├── pdf_extractor.py     # PDF processing
├── utils.py             # Utility functions
├── requirements.txt     # Python dependencies
├── README.md           # Documentation
├── data/               # Output directory
│   └── csv/           # Generated CSV files
└── logs/              # Log files
    └── scraper.log    # Main log file
```

## ⚙️ Configuration

### Website Configuration
Modify `config.py` to:
- Add new exam websites
- Update URL patterns
- Adjust scraping parameters
- Configure CSV output format

### Scraping Settings
```python
SCRAPER_CONFIG = {
    "delay_between_requests": 2,  # Seconds between requests
    "max_retries": 3,             # Retry attempts for failed requests
    "timeout": 30,                # Request timeout in seconds
    "batch_size": 50,             # Questions per batch
    "enable_selenium": True,      # Use Selenium for dynamic content
    "headless": True,             # Run browser in headless mode
}
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Chrome/WebDriver Issues
```bash
# Error: WebDriver not found
# Solution: Update Chrome and reinstall webdriver-manager
pip uninstall webdriver-manager
pip install webdriver-manager
```

#### 2. PDF Extraction Issues
```bash
# Error: PDF libraries not available
# Solution: Install PDF processing libraries
pip install PyPDF2 pdfplumber PyMuPDF
```

#### 3. Memory Issues
```bash
# Error: Out of memory
# Solution: Reduce max_pdfs parameter
python main.py --website upsc --max-pdfs 5
```

#### 4. Network/Timeout Issues
```bash
# Error: Request timeout
# Solution: Increase timeout in config.py or use fewer concurrent requests
```

### Logging
Check log files for detailed error information:
- Main log: `logs/scraper.log`
- Enable verbose logging: `python main.py -v`

## 📈 Performance Tips

1. **Use async scraping** for faster processing:
   ```bash
   python main.py --all --async
   ```

2. **Limit PDF count** for testing:
   ```bash
   python main.py --website upsc --max-pdfs 5
   ```

3. **Process one website at a time** for stability:
   ```bash
   python main.py --website ssc --max-pdfs 20
   ```

4. **Monitor system resources** - PDF processing is memory-intensive

## 🔒 Ethical Considerations

- **Respect robots.txt** - The scraper includes delays between requests
- **Don't overload servers** - Use reasonable request limits
- **Educational use only** - Extracted content should be used responsibly
- **Copyright compliance** - Ensure proper attribution to source websites

## 📈 Data Loading to Supabase

After scraping, you can load the CSV files to your Supabase database:

### 1. Create Tables
```sql
-- Create exam boards table
CREATE TABLE exam_boards (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    website_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create exams table  
CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    exam_board_id INTEGER REFERENCES exam_boards(id),
    exam_type VARCHAR(100),
    year INTEGER,
    subject VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID REFERENCES exams(id),
    question_number INTEGER,
    statement TEXT NOT NULL,
    marks INTEGER DEFAULT 1,
    negative_marks DECIMAL(3,2) DEFAULT 0,
    difficulty_level VARCHAR(20) DEFAULT 'medium',
    topic VARCHAR(100),
    explanation TEXT,
    source_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create choices table
CREATE TABLE choices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID REFERENCES questions(id),
    choice_key CHAR(1),
    text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Load CSV Data
Use the Supabase dashboard or a Python script to load the generated CSV files into these tables.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is for educational purposes. Please respect the terms of use of the scraped websites.

## 🆘 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review log files for error details
3. Ensure all dependencies are installed
4. Verify your internet connection

---

**Happy Scraping! 🎉**

*Remember to use this tool responsibly and in accordance with website terms of service.*
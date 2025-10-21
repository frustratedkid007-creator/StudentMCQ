"""
PDF text extraction and question parsing module
"""
import os
import re
import logging
from typing import List, Dict, Optional, Tuple
import requests
from urllib.parse import urlparse
import tempfile

try:
    import PyPDF2
    import pdfplumber
    import fitz  # PyMuPDF
    PDF_LIBRARIES_AVAILABLE = True
except ImportError:
    PDF_LIBRARIES_AVAILABLE = False
    logging.warning("PDF libraries not available. Install PyPDF2, pdfplumber, and PyMuPDF for PDF processing.")

from utils import (
    clean_text, parse_question_text, validate_question_data,
    create_csv_row, get_random_delay, retry_on_failure
)

logger = logging.getLogger(__name__)

class PDFExtractor:
    """Extract text and questions from PDF files."""
    
    def __init__(self):
        self.temp_dir = tempfile.mkdtemp()
        
    def __del__(self):
        """Clean up temporary files."""
        import shutil
        if hasattr(self, 'temp_dir') and os.path.exists(self.temp_dir):
            shutil.rmtree(self.temp_dir, ignore_errors=True)
    
    @retry_on_failure(max_retries=3)
    def download_pdf(self, url: str) -> Optional[str]:
        """Download PDF from URL and return local path."""
        if not PDF_LIBRARIES_AVAILABLE:
            logger.error("PDF libraries not available for downloading PDFs")
            return None
            
        try:
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            
            response = requests.get(url, headers=headers, timeout=30, stream=True)
            response.raise_for_status()
            
            # Generate filename from URL
            parsed_url = urlparse(url)
            filename = os.path.basename(parsed_url.path) or 'document.pdf'
            if not filename.endswith('.pdf'):
                filename += '.pdf'
            
            local_path = os.path.join(self.temp_dir, filename)
            
            with open(local_path, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
            
            logger.info(f"Downloaded PDF: {filename} ({len(response.content)} bytes)")
            return local_path
            
        except Exception as e:
            logger.error(f"Failed to download PDF from {url}: {e}")
            return None
    
    def extract_text_pypdf2(self, pdf_path: str) -> str:
        """Extract text using PyPDF2."""
        try:
            with open(pdf_path, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                text = ""
                
                for page_num, page in enumerate(reader.pages):
                    try:
                        page_text = page.extract_text()
                        if page_text:
                            text += f"\\n--- Page {page_num + 1} ---\\n{page_text}"
                    except Exception as e:
                        logger.warning(f"Failed to extract text from page {page_num + 1}: {e}")
                        continue
                
                return text
                
        except Exception as e:
            logger.error(f"PyPDF2 extraction failed: {e}")
            return ""
    
    def extract_text_pdfplumber(self, pdf_path: str) -> str:
        """Extract text using pdfplumber (better for tables)."""
        try:
            text = ""
            with pdfplumber.open(pdf_path) as pdf:
                for page_num, page in enumerate(pdf.pages):
                    try:
                        page_text = page.extract_text()
                        if page_text:
                            text += f"\\n--- Page {page_num + 1} ---\\n{page_text}"
                        
                        # Also extract tables if any
                        tables = page.extract_tables()
                        for table in tables:
                            table_text = "\\n".join([" | ".join(row) for row in table if row])
                            text += f"\\n[TABLE]\\n{table_text}\\n[/TABLE]\\n"
                    
                    except Exception as e:
                        logger.warning(f"Failed to extract from page {page_num + 1}: {e}")
                        continue
            
            return text
            
        except Exception as e:
            logger.error(f"pdfplumber extraction failed: {e}")
            return ""
    
    def extract_text_pymupdf(self, pdf_path: str) -> str:
        """Extract text using PyMuPDF (good for complex layouts)."""
        try:
            text = ""
            doc = fitz.open(pdf_path)
            
            for page_num in range(doc.page_count):
                try:
                    page = doc[page_num]
                    page_text = page.get_text()
                    
                    if page_text:
                        text += f"\\n--- Page {page_num + 1} ---\\n{page_text}"
                
                except Exception as e:
                    logger.warning(f"Failed to extract from page {page_num + 1}: {e}")
                    continue
            
            doc.close()
            return text
            
        except Exception as e:
            logger.error(f"PyMuPDF extraction failed: {e}")
            return ""
    
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """Extract text using the best available method."""
        if not PDF_LIBRARIES_AVAILABLE:
            logger.error("PDF libraries not available")
            return ""
        
        # Try different extraction methods in order of preference
        extraction_methods = [
            ("pdfplumber", self.extract_text_pdfplumber),
            ("PyMuPDF", self.extract_text_pymupdf),
            ("PyPDF2", self.extract_text_pypdf2),
        ]
        
        for method_name, method_func in extraction_methods:
            try:
                logger.info(f"Trying {method_name} for text extraction...")
                text = method_func(pdf_path)
                
                if text and len(text.strip()) > 100:  # Minimum meaningful content
                    logger.info(f"Successfully extracted text using {method_name} ({len(text)} chars)")
                    return text
                else:
                    logger.warning(f"{method_name} extracted insufficient text")
                    
            except Exception as e:
                logger.warning(f"{method_name} failed: {e}")
                continue
        
        logger.error("All PDF extraction methods failed")
        return ""
    
    def identify_question_sections(self, text: str) -> List[str]:
        """Split text into individual question sections."""
        # Common patterns for question starts
        question_patterns = [
            r'^\\s*(Q\\.?\\s*\\d+|Question\\s+\\d+|\\d+\\.|\\d+\\))\\s*',  # Q.1, Question 1, 1., 1)
            r'^\\s*\\d+\\s*[\\-\\.]\\s*',  # 1 - , 1. 
            r'^\\s*\\[\\s*\\d+\\s*\\]\\s*',  # [1]
        ]
        
        # Split by question patterns
        sections = []
        current_section = []
        
        lines = text.split('\\n')
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Check if this line starts a new question
            is_question_start = False
            for pattern in question_patterns:
                if re.match(pattern, line, re.MULTILINE):
                    is_question_start = True
                    break
            
            if is_question_start and current_section:
                # Save previous section
                sections.append('\\n'.join(current_section))
                current_section = [line]
            else:
                current_section.append(line)
        
        # Add the last section
        if current_section:
            sections.append('\\n'.join(current_section))
        
        # Filter out very short sections
        sections = [s for s in sections if len(s.split()) > 10]
        
        logger.info(f"Identified {len(sections)} potential question sections")
        return sections
    
    def extract_questions_from_text(self, text: str, metadata: Dict) -> List[Dict]:
        """Extract structured questions from raw text."""
        questions = []
        
        # Identify question sections
        sections = self.identify_question_sections(text)
        
        for i, section in enumerate(sections):
            try:
                # Parse the section
                question_data = parse_question_text(section)
                
                # Validate the parsed data
                if not validate_question_data(question_data):
                    logger.debug(f"Invalid question data in section {i+1}")
                    continue
                
                # Create metadata for this question
                question_metadata = metadata.copy()
                question_metadata['question_number'] = i + 1
                
                # Create CSV row
                csv_row = create_csv_row(question_data, question_metadata)
                questions.append(csv_row)
                
            except Exception as e:
                logger.warning(f"Failed to parse section {i+1}: {e}")
                continue
        
        logger.info(f"Successfully extracted {len(questions)} valid questions")
        return questions
    
    def process_pdf_url(self, url: str, metadata: Dict) -> List[Dict]:
        """Process a PDF URL and extract questions."""
        # Download the PDF
        pdf_path = self.download_pdf(url)
        if not pdf_path:
            return []
        
        try:
            # Extract text from PDF
            text = self.extract_text_from_pdf(pdf_path)
            if not text:
                logger.error(f"No text extracted from {url}")
                return []
            
            # Add source URL to metadata
            metadata['source_url'] = url
            
            # Extract questions
            questions = self.extract_questions_from_text(text, metadata)
            
            return questions
            
        finally:
            # Clean up downloaded file
            if os.path.exists(pdf_path):
                os.unlink(pdf_path)
    
    def extract_metadata_from_pdf_text(self, text: str) -> Dict:
        """Extract metadata from PDF text content."""
        metadata = {}
        
        # Extract exam name/title (usually in the first few lines)
        first_lines = text.split('\\n')[:10]
        for line in first_lines:
            line = line.strip()
            if len(line) > 10 and any(keyword in line.lower() for keyword in 
                                     ['examination', 'test', 'paper', 'exam']):
                metadata['exam_name'] = clean_text(line)
                break
        
        # Extract year
        year_pattern = r'\\b(20\\d{2})\\b'
        years = re.findall(year_pattern, text)
        if years:
            metadata['year'] = int(years[0])
        
        # Extract subject from common patterns
        subject_patterns = {
            'mathematics': ['mathematics', 'math', 'numerical ability', 'quantitative'],
            'english': ['english', 'language', 'verbal ability', 'comprehension'],
            'reasoning': ['reasoning', 'logical', 'analytical'],
            'general_knowledge': ['general knowledge', 'gk', 'current affairs', 'awareness'],
            'science': ['science', 'physics', 'chemistry', 'biology'],
            'computer': ['computer', 'information technology', 'programming']
        }
        
        text_lower = text.lower()
        for subject, keywords in subject_patterns.items():
            if any(keyword in text_lower for keyword in keywords):
                metadata['subject'] = subject
                break
        
        # Extract section information
        if 'section' in text_lower:
            sections = re.findall(r'section[\\s:-]*([a-z]+)', text_lower)
            if sections:
                metadata['section'] = sections[0].capitalize()
        
        return metadata

def process_pdf_batch(pdf_urls: List[Tuple[str, Dict]], output_dir: str) -> None:
    """Process multiple PDFs in batch."""
    extractor = PDFExtractor()
    all_questions = []
    
    for i, (url, metadata) in enumerate(pdf_urls):
        logger.info(f"Processing PDF {i+1}/{len(pdf_urls)}: {url}")
        
        try:
            questions = extractor.process_pdf_url(url, metadata)
            all_questions.extend(questions)
            
            logger.info(f"Extracted {len(questions)} questions from {url}")
            
        except Exception as e:
            logger.error(f"Failed to process {url}: {e}")
            continue
        
        # Add delay between requests
        if i < len(pdf_urls) - 1:
            delay = get_random_delay()
            logger.debug(f"Waiting {delay:.1f}s before next request...")
            time.sleep(delay)
    
    # Save all questions to CSV
    if all_questions:
        filename = os.path.join(output_dir, f"extracted_questions_{len(all_questions)}.csv")
        save_to_csv(all_questions, filename)
    
    return all_questions
import io
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

# Add week-01 to sys.path so we can import main
WEEK01_DIR = Path(__file__).resolve().parent.parent / "week-01"
sys.path.insert(0, str(WEEK01_DIR))

import main


class TestStudyNotesAnalyzer(unittest.TestCase):

    def setUp(self):
        self.test_dir = tempfile.TemporaryDirectory()
        self.test_path = Path(self.test_dir.name)

    def tearDown(self):
        self.test_dir.cleanup()

    # ==========================
    # Paragraph Counting Tests
    # ==========================

    def test_paragraph_counting_single_paragraph(self):
        text = "This is a single paragraph without line breaks."
        self.assertEqual(main.count_paragraphs(text), 1)

    def test_paragraph_counting_multiple_paragraphs(self):
        text = "Paragraph one.\n\nParagraph two.\n\nParagraph three."
        self.assertEqual(main.count_paragraphs(text), 3)

    def test_paragraph_counting_consecutive_blank_lines(self):
        text = "Paragraph one.\n\n\n\n\nParagraph two.\n\n\nParagraph three."
        self.assertEqual(main.count_paragraphs(text), 3)

    def test_paragraph_counting_whitespace_only_lines(self):
        text = "Paragraph one.\n   \n\t\n  \t  \nParagraph two.\n \nParagraph three."
        self.assertEqual(main.count_paragraphs(text), 3)

    def test_paragraph_counting_empty_input(self):
        self.assertEqual(main.count_paragraphs(""), 0)

    def test_paragraph_counting_only_whitespace(self):
        self.assertEqual(main.count_paragraphs("   \n\t\n  \n"), 0)

    def test_paragraph_counting_leading_and_trailing_blank_lines(self):
        text = "\n\n   \nParagraph one.\n\nParagraph two.\n\n  \t  \n\n"
        self.assertEqual(main.count_paragraphs(text), 2)

    def test_paragraph_counting_example_from_requirements(self):
        text = (
            "Python is a programming language.\n"
            "\n"
            "    \n"
            "Python supports AI and ML.\n"
            "\n"
            "\n"
            "Machine Learning is a field of AI."
        )
        self.assertEqual(main.count_paragraphs(text), 3)

    # ==========================
    # Text Metrics Tests
    # ==========================

    def test_count_characters(self):
        text = "Hello World!\n"
        self.assertEqual(main.count_characters(text), 13)

    def test_count_words(self):
        text = "Python is   awesome and powerful."
        self.assertEqual(main.count_words(text), 5)

    def test_count_lines(self):
        text = "Line 1\nLine 2\nLine 3\n"
        self.assertEqual(main.count_lines(text), 3)

    # ==========================
    # Keyword Validation Tests
    # ==========================

    def test_keyword_count_case_insensitive(self):
        text = "Python python PYTHON PyThOn programming."
        self.assertEqual(main.count_keyword(text, "python"), 4)
        self.assertEqual(main.count_keyword(text, "PYTHON"), 4)
        self.assertEqual(main.count_keyword(text, "pYtHoN"), 4)

    @patch("builtins.input", side_effect=["python"])
    def test_get_validated_keyword_valid(self, mock_input):
        result = main.get_validated_keyword()
        self.assertEqual(result, "python")

    @patch("builtins.input", side_effect=["", "   ", "\t", "  \n  ", "machine learning"])
    @patch("sys.stdout", new_callable=io.StringIO)
    def test_get_validated_keyword_rejects_empty_and_whitespace(self, mock_stdout, mock_input):
        result = main.get_validated_keyword()
        self.assertEqual(result, "machine learning")
        output = mock_stdout.getvalue()
        self.assertEqual(
            output.count("Please enter a valid keyword. Empty keywords are not allowed."),
            4
        )

    # ==========================
    # File & Path Handling Tests
    # ==========================

    def test_read_notes_utf8(self):
        sample_file = self.test_path / "notes.txt"
        test_content = "Special characters: é, ü, ñ, π, 🤖\nLine 2."
        sample_file.write_text(test_content, encoding="utf-8")

        read_content = main.read_notes(sample_file)
        self.assertEqual(read_content, test_content)

    def test_save_report_creates_directories_automatically(self):
        nested_output_dir = self.test_path / "nested" / "output" / "dir"
        report_file = nested_output_dir / "test_report.txt"

        self.assertFalse(nested_output_dir.exists())

        report_content = "Test report content"
        main.save_report(report_content, report_file)

        self.assertTrue(report_file.exists())
        self.assertEqual(report_file.read_text(encoding="utf-8"), report_content)

    def test_missing_input_file_handling(self):
        non_existent = self.test_path / "does_not_exist.txt"
        output_file = self.test_path / "report.txt"

        with patch("sys.stdout", new_callable=io.StringIO) as mock_stdout:
            main.analyze_study_notes(non_existent, output_file)
            output = mock_stdout.getvalue()
            self.assertIn("was not found", output)

    # ===============================================
    # Execution from Different Working Directories
    # ===============================================

    def test_run_from_week01_directory(self):
        main_script = WEEK01_DIR / "main.py"
        process = subprocess.run(
            [sys.executable, str(main_script)],
            cwd=str(WEEK01_DIR),
            input="Python\n",
            capture_output=True,
            text=True
        )
        self.assertEqual(process.returncode, 0)
        self.assertIn("Total Characters: 343", process.stdout)
        self.assertIn("Keyword Occurrences: 3", process.stdout)
        self.assertIn("Report saved successfully", process.stdout)

    def test_run_from_project_root_directory(self):
        root_dir = WEEK01_DIR.parent
        main_script = WEEK01_DIR / "main.py"
        process = subprocess.run(
            [sys.executable, str(main_script)],
            cwd=str(root_dir),
            input="Python\n",
            capture_output=True,
            text=True
        )
        self.assertEqual(process.returncode, 0)
        self.assertIn("Total Characters: 343", process.stdout)
        self.assertIn("Keyword Occurrences: 3", process.stdout)

    def test_run_from_different_working_directory(self):
        # Run from temporary directory
        main_script = WEEK01_DIR / "main.py"
        process = subprocess.run(
            [sys.executable, str(main_script)],
            cwd=str(self.test_path),
            input="Python\n",
            capture_output=True,
            text=True
        )
        self.assertEqual(process.returncode, 0)
        self.assertIn("Total Characters: 343", process.stdout)
        self.assertIn("Keyword Occurrences: 3", process.stdout)


if __name__ == "__main__":
    unittest.main()

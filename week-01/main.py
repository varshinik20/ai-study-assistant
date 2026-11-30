from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
NOTES_FILE = BASE_DIR / "sample_notes.txt"
OUTPUT_DIR = BASE_DIR / "output"
REPORT_FILE = OUTPUT_DIR / "analysis_report.txt"


def read_notes(file_path: Path | str) -> str:
    path = Path(file_path)
    with open(path, "r", encoding="utf-8") as file:
        return file.read()


def count_characters(text: str) -> int:
    return len(text)


def count_words(text: str) -> int:
    return len(text.split())


def count_lines(text: str) -> int:
    return len(text.splitlines())


def count_paragraphs(text: str) -> int:
    paragraphs = 0
    in_paragraph = False

    for line in text.splitlines():
        if line.strip():
            if not in_paragraph:
                paragraphs += 1
                in_paragraph = True
        else:
            in_paragraph = False

    return paragraphs


def count_keyword(text: str, keyword: str) -> int:
    return text.lower().count(keyword.lower())


def get_validated_keyword() -> str:
    while True:
        keyword = input("\nEnter a keyword to search: ")
        cleaned = keyword.strip()
        if not cleaned:
            print("Please enter a valid keyword. Empty keywords are not allowed.")
            continue
        return cleaned


def save_report(report: str, output_path: Path | str = REPORT_FILE) -> None:
    dest_path = Path(output_path)
    dest_path.parent.mkdir(parents=True, exist_ok=True)

    with open(dest_path, "w", encoding="utf-8") as file:
        file.write(report)

    print(f"\nReport saved successfully to {dest_path.name}!")


def analyze_study_notes(input_path: Path | str = NOTES_FILE, output_path: Path | str = REPORT_FILE) -> None:
    try:
        content = read_notes(input_path)

        print("\n===== STUDY NOTES =====")
        print("-----------------------")
        print(content)

        print("\n===== NOTES ANALYSIS =====")

        characters = count_characters(content)
        words = count_words(content)
        lines = count_lines(content)
        paragraphs = count_paragraphs(content)

        print("Total Characters:", characters)
        print("Total Words:", words)
        print("Total Lines:", lines)
        print("Total Paragraphs:", paragraphs)

        keyword = get_validated_keyword()
        keyword_count = count_keyword(content, keyword)

        print("Keyword:", keyword)
        print("Keyword Occurrences:", keyword_count)

        report = f"""===== STUDY NOTES ANALYSIS =====

Characters: {characters}
Words: {words}
Lines: {lines}
Paragraphs: {paragraphs}

Keyword: {keyword}
Keyword Occurrences: {keyword_count}
"""

        save_report(report, output_path)

    except FileNotFoundError:
        print(f"\nError: {Path(input_path).name} was not found.")
        print(f"Please ensure the file exists at: {Path(input_path)}")


def main():
    analyze_study_notes(NOTES_FILE, REPORT_FILE)


if __name__ == "__main__":
    main()

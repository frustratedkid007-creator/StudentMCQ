#!/usr/bin/env python3
"""
Display sample questions from the generated dataset
"""
import pandas as pd
import os

def show_sample_questions():
    """Display sample questions from the dataset"""
    
    csv_file = r'C:\Users\PC\Documents\Projects\StudentsMCQ\scrapped_data\csv\mock_exam_50_questions.csv'
    
    if not os.path.exists(csv_file):
        print(f"❌ CSV file not found: {csv_file}")
        return
    
    # Load the dataset
    df = pd.read_csv(csv_file)
    
    print("📊 SAMPLE QUESTIONS FROM YOUR DATASET")
    print("=" * 80)
    print(f"Total Questions Available: {len(df)}")
    print(f"Subjects: {', '.join(df['subject'].unique())}")
    print("=" * 80)
    
    # Show first 5 questions
    for i, row in df.head(5).iterrows():
        print(f"\nQ{i+1}. {row['question_text']}")
        print(f"   A) {row['option_a']}")
        print(f"   B) {row['option_b']}")
        print(f"   C) {row['option_c']}")
        print(f"   D) {row['option_d']}")
        print(f"   ✅ Answer: {row['correct_answer']}")
        print(f"   💡 Explanation: {row['explanation']}")
        print(f"   📚 Subject: {row['subject']} | Difficulty: {row['difficulty_level']} | Marks: {row['marks']}")
        print("-" * 80)
    
    # Show statistics
    print("\n📈 DATASET STATISTICS")
    print("=" * 40)
    
    print("\nSubject Distribution:")
    subject_counts = df['subject'].value_counts()
    for subject, count in subject_counts.items():
        print(f"  {subject}: {count} questions")
    
    print("\nDifficulty Distribution:")
    difficulty_counts = df['difficulty_level'].value_counts()
    for difficulty, count in difficulty_counts.items():
        print(f"  {difficulty}: {count} questions")
    
    print("\nExam Board Distribution:")
    board_counts = df['exam_board'].value_counts()
    for board, count in board_counts.items():
        print(f"  {board}: {count} questions")
    
    print(f"\nTotal Marks Available: {df['marks'].sum()}")
    print(f"Average Marks per Question: {df['marks'].mean():.2f}")
    
    print("\n🚀 YOUR DATASET IS READY FOR WEBSITE TESTING!")

if __name__ == "__main__":
    show_sample_questions()
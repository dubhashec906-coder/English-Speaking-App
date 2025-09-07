

export type Screen = 'home' | 'practice' | 'vocabulary' | 'progress' | 'profile';

export interface LexiconEntry {
    word: string;
    meaning_mr: string;
    easy_example: string;
}

export interface ChetssResponse {
    english: string;
    marathi: string;
    lexicon: LexiconEntry[];
    feedback: string | null;
    corrected_user_sentence: string | null;
    correction_explanation_mr: string | null;
    error_type: string | null; // e.g., "Tense Mismatch", "Article Error"
    hint: string;
    task: string;
    cefr: string; // e.g., "A2"
    target_tense: string; // e.g., "Present Continuous"
    focus: string; // e.g., "Vocabulary"
    next_checkpoint: string; // e.g., "Using 'going to' for future plans"
}

export interface ChetssSpeakResponse {
    prompt_english: string;
    prompt_marathi: string;
    suggested_answer_english: string;
    suggested_answer_marathi: string;
    feedback_english: string | null;
    feedback_marathi: string | null;
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string | ChetssResponse;
}

export interface ProgressEntry {
    date: string;
    user_sentence: string;
    corrected_sentence: string;
    explanation_marathi: string;
    error_type: string;
}

export interface ThemedWordList {
    theme: string;
    words: LexiconEntry[];
}

export interface VocabularyResponse {
    wordOfTheDay: LexiconEntry;
    themedLists: ThemedWordList[];
}

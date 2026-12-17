export function readQuarkQuestion(message: string): {
  question: string;
  answerOnly: boolean;
  isFollowUp: boolean;
  depth: string | null;
};

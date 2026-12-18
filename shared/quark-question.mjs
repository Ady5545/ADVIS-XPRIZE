const depthPrefix = /^(quick answer|technical detail|teach me)(?:\s*[:,—-]\s*|\s+about\s+)/i;
const followUp = /^(?:why|how so|what about (?:it|that|its .+)|what (?:can i|can we) do with (?:it|this|that)(?: model)?)\s*[?.!]*$/i;

export function readQuarkQuestion(message) {
  const input = message.trim();
  const prefix = input.match(depthPrefix);
  const question = prefix ? input.slice(prefix[0].length) : input;
  const isFollowUp = followUp.test(question);
  const answerOnly = Boolean(prefix) || isFollowUp ||
    /^(?:(?:please\s+)?(?:explain|describe|define|tell me|teach me)|what|why|how|when|where|which|who|is|are|does|do|did|should|if|suppose|imagine|hypothetically|don't|do not)\b/i.test(question) ||
    /^(?:can|could|would|will)\s+(?!you\b)/i.test(question) ||
    /^(?:(?:can|could|would|will) you\s+(?:please\s+)?|please\s+)?(?:explain|describe|define|tell me|teach me|show(?: me)?)\s+(?:me\s+)?(?:how|what|why|when|where|whether)\b/i.test(question) ||
    /^(?:can|could|would|will) you\s+(?:please\s+)?(?:explain|describe|define|tell me|teach me)\b/i.test(question) ||
    /^(?:compare\s+(?:it|this|that|v8|v12)\b|what[- ]if\b|no[, ]+i meant\b)/i.test(question);

  return { question, answerOnly, isFollowUp, depth: prefix?.[1].toLowerCase() ?? null };
}

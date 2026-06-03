import { base44 } from './client';

export async function analyzeMessage(content, message_type, senior_user_id) {
  return base44.functions.pearlAnalyze({ content, message_type, senior_user_id });
}

export async function chatWithPearl(messages, senior_user_id, senior_name, session_id) {
  return base44.functions.pearlChat({ messages, senior_user_id, senior_name, session_id });
}

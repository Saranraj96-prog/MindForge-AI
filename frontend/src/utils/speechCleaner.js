/**
 * Speech Text Cleaner Pipeline for MindForge AI Read Aloud.
 * Converts AI Markdown text into clean, natural spoken speech.
 * Eliminates Markdown syntax like hashtags, asterisks, backticks, bullet dashes, brackets, URLs.
 * Adds natural pauses after headings, paragraphs, and list items.
 */

export function cleanTextForSpeech(markdownText) {
  if (!markdownText) return '';

  let text = markdownText;

  // Replace code blocks with descriptive text
  text = text.replace(/```[\s\S]*?```/g, ' [Code example skipped for audio narration.] ');
  text = text.replace(/`([^`]+)`/g, '$1');

  // Replace Markdown Headings with text + period for natural pause
  text = text.replace(/#{1,6}\s*(.+)/g, '$1. ');

  // Replace bullet points and numbered list markers with text + period
  text = text.replace(/^[\s]*[-\*\+]\s+(.+)/gm, '$1. ');
  text = text.replace(/^[\s]*\d+\.\s+(.+)/gm, '$1. ');

  // Remove bold, italic, strikethrough formatting symbols
  text = text.replace(/(\*\*|__)(.*?)\1/g, '$2');
  text = text.replace(/(\*|_)(.*?)\1/g, '$2');
  text = text.replace(/~~(.*?)~~/g, '$1');

  // Remove Markdown links [text](url) -> text
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // Remove standalone URLs
  text = text.replace(/https?:\/\/\S+/g, '');

  // Remove blockquote arrows
  text = text.replace(/^>\s*/gm, '');

  // Remove table dividers and pipes
  text = text.replace(/\|/g, ' ');

  // Remove remaining Markdown syntax symbols like #, *, _, ~, `, [ ]
  text = text.replace(/[#\*_~`\[\]]/g, '');

  // Normalize excessive punctuation and whitespace
  text = text.replace(/\n{2,}/g, '. ');
  text = text.replace(/\n/g, ' ');
  text = text.replace(/\s{2,}/g, ' ');
  text = text.replace(/\.{2,}/g, '. ');
  text = text.replace(/\.\s*\./g, '.');

  return text.trim();
}

'use client'

import React from 'react'
import DOMPurify from 'isomorphic-dompurify'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  // Convert markdown-like syntax to HTML
  const formatContent = (text: string): string => {
    let formatted = text

    // Headers
    formatted = formatted.replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-white mt-6 mb-3 flex items-center gap-2"><span class="text-indigo-400">▸</span>$1</h3>')
    formatted = formatted.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-white mt-8 mb-4 flex items-center gap-2"><span class="text-indigo-400">●</span>$1</h2>')
    formatted = formatted.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-white mt-8 mb-4 border-b border-white/10 pb-2">$1</h1>')

    // Bold
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>')
    
    // Italic
    formatted = formatted.replace(/\*(.*?)\*/g, '<em class="italic text-indigo-200">$1</em>')
    
    // Code blocks (``` syntax)
    formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<div class="my-4 rounded-lg overflow-hidden border border-indigo-500/20">
        <div class="bg-indigo-950/50 px-4 py-2 text-xs font-mono text-indigo-300 border-b border-indigo-500/20 flex items-center gap-2">
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          ${lang || 'code'}
        </div>
        <pre class="bg-slate-900/90 p-4 overflow-x-auto"><code class="text-sm text-slate-200 font-mono leading-relaxed">${code.trim()}</code></pre>
      </div>`
    })

    // Inline code
    formatted = formatted.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-indigo-950/50 text-indigo-300 font-mono text-sm border border-indigo-500/30">$1</code>')

    // Links
    formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:text-indigo-300 underline decoration-indigo-500/50 hover:decoration-indigo-400 transition-colors">$1 <svg class="inline w-3 h-3 -mt-1" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"></path><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z"></path></svg></a>')

    // Unordered lists
    formatted = formatted.replace(/^\s*[-*]\s+(.+)$/gim, '<li class="ml-4 mb-2 text-slate-300 flex items-start gap-2 leading-relaxed"><span class="text-indigo-400 mt-1 shrink-0">•</span><span>$1</span></li>')
    formatted = formatted.replace(/((?:<li class="ml-4.*?<\/li>\n?)+)/g, '<ul class="my-3 space-y-1">$1</ul>')

    // Numbered lists
    formatted = formatted.replace(/^\s*(\d+)\.\s+(.+)$/gim, '<li class="ml-4 mb-2 text-slate-300 flex items-start gap-3 leading-relaxed"><span class="font-semibold text-indigo-400 shrink-0 min-w-[1.5rem]">$1.</span><span>$2</span></li>')
    formatted = formatted.replace(/((?:<li class="ml-4 mb-2 text-slate-300 flex.*?<\/li>\n?)+)/g, '<ol class="my-3 space-y-1">$1</ol>')

    // Blockquotes
    formatted = formatted.replace(/^&gt;\s+(.+)$/gim, '<blockquote class="border-l-4 border-indigo-500 bg-indigo-950/30 pl-4 py-2 my-3 italic text-indigo-200">$1</blockquote>')

    // Horizontal rules
    formatted = formatted.replace(/^---$/gim, '<hr class="my-6 border-t border-white/10" />')

    // Tables (basic support)
    formatted = formatted.replace(/\|(.+)\|\n\|[\s\-:]+\|/g, (match) => {
      const rows = match.split('\n').filter(r => r.trim())
      if (rows.length < 2) return match
      
      const headers = rows[0].split('|').filter(h => h.trim()).map(h => h.trim())
      return `<div class="my-4 overflow-x-auto"><table class="w-full border border-white/10 rounded-lg overflow-hidden"><thead class="bg-indigo-950/50"><tr>${headers.map(h => `<th class="px-4 py-2 text-left text-sm font-semibold text-indigo-300 border-b border-white/10">${h}</th>`).join('')}</tr></thead><tbody>`
    })

    // Table rows
    formatted = formatted.replace(/\|(.+)\|/g, (match) => {
      if (match.includes('-')) return '' // Skip separator row
      const cells = match.split('|').filter(c => c.trim()).map(c => c.trim())
      return `<tr class="border-b border-white/5 hover:bg-white/5 transition-colors">${cells.map(c => `<td class="px-4 py-2 text-sm text-slate-300">${c}</td>`).join('')}</tr>`
    })

    // Close table
    if (formatted.includes('<tbody>')) {
      formatted = formatted.replace(/<\/tr>(?![\s\S]*<\/tr>)/, '</tr></tbody></table></div>')
    }

    // Paragraphs (double line breaks)
    formatted = formatted.replace(/\n\n/g, '<br/><br/>')
    formatted = formatted.replace(/\n/g, '<br/>')

    // [verified] citation badges
    formatted = formatted.replace(/\[verified\]/gi, '<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400 align-middle ml-1"><svg class="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>Verified</span>')

    // Emoji enhancement
    formatted = formatted.replace(/([\u{1F300}-\u{1F9FF}])/gu, '<span class="inline-block text-lg">$1</span>')

    return formatted
  }

  const sanitizedHTML = DOMPurify.sanitize(formatContent(content), {
    ADD_ATTR: ['target', 'rel'],
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'code', 'pre', 'blockquote', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span', 'svg', 'path'],
  })

  return (
    <div 
      className={`prose prose-invert max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
      style={{
        lineHeight: '1.7',
        fontSize: '0.9375rem'
      }}
    />
  )
}

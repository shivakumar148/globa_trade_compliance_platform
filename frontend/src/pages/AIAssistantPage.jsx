import React, { useState } from 'react'
import { aiAPI } from '../api'
import { Bot, Send, User, Zap, AlertTriangle, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const SUGGESTIONS = [
  'What documents are required for a payment dispute?',
  'How long does the mediation process typically take?',
  'What is the difference between arbitration and mediation?',
  'How do I escalate a complaint to the next level?',
  'What are Incoterms and how do they affect liability?',
  'How can I prove product quality issues?',
]

export default function AIAssistantPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      id: 1, role: 'ai',
      text: "Hello! I'm your GlobalTrade AI Assistant, powered by Gemini AI. I can help you understand trade dispute processes, guide you through filing complaints, explain trade regulations, and answer questions about international trade.\n\n⚠️ **Disclaimer**: My responses are informational only. For legal or binding decisions, please consult a certified trade mediator.\n\nHow can I help you today?",
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg) return

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: msg, timestamp: new Date() }])
    setInput('')
    setLoading(true)

    try {
      const res = await aiAPI.chat(msg)
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'ai',
        text: res.data.response,
        timestamp: new Date(),
        aiGenerated: true
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'ai',
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date(),
        error: true
      }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => setMessages(prev => [prev[0]])

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-purple-400" />
            AI Trade Assistant
          </h1>
          <p className="text-dark-400 text-sm mt-1">Powered by Google Gemini — Informational use only</p>
        </div>
        <button onClick={clearChat} className="btn-secondary">
          <RefreshCw className="w-4 h-4" /> New Chat
        </button>
      </div>

      {/* Disclaimer */}
      <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
        <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
        <p className="text-xs text-yellow-400">
          AI responses are informational only. Confidence scores and AI outputs require human review. No legally binding decisions are made by AI.
        </p>
      </div>

      {/* Chat */}
      <div className="flex-1 card p-0 overflow-hidden flex flex-col min-h-[480px]">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-purple-400" />
                </div>
              )}
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white rounded-tr-sm'
                    : msg.error
                    ? 'bg-red-500/10 border border-red-500/30 text-red-400 rounded-tl-sm'
                    : 'bg-dark-800 border border-dark-700 text-dark-200 rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-dark-600">
                    {msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.aiGenerated && (
                    <span className="text-xs text-purple-500 flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5" /> AI • Human review required
                    </span>
                  )}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-primary-400" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-purple-400" />
              </div>
              <div className="bg-dark-800 border border-dark-700 px-4 py-3 rounded-2xl rounded-tl-sm">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-dark-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-dark-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-dark-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        <div className="px-4 py-2 border-t border-dark-700">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => sendMessage(s)}
                className="text-xs px-3 py-1.5 bg-dark-800 border border-dark-600 text-dark-400 hover:text-dark-200 hover:border-dark-500 rounded-full whitespace-nowrap transition-colors flex-shrink-0">
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-dark-700">
          <div className="flex gap-2">
            <input type="text" value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about trade disputes, regulations, procedures..."
              className="input-field flex-1" />
            <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
              className="btn-primary px-3 disabled:opacity-50">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

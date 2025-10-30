'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, Send, X, Plus, Clock, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  agentData?: {
    response: string
    resolved: boolean
    escalation_offered: boolean
    confidence: number
    sources_used: string[]
    suggested_follow_up: string
    metadata: {
      query_type: string
      conversation_turn: number
      knowledge_base_search_performed: boolean
    }
  }
}

interface ConversationState {
  messages: Message[]
  isResolved: boolean
  conversationTurn: number
  sessionId: string
}

export default function HomePage() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [conversationState, setConversationState] = useState<ConversationState>({
    messages: [],
    isResolved: false,
    conversationTurn: 0,
    sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: `msg_${Date.now()}`,
        type: 'agent',
        content: 'Hello! Welcome to Customer Support. How can I help you today?',
        timestamp: new Date(),
        agentData: {
          response: 'Hello! Welcome to Customer Support. How can I help you today?',
          resolved: false,
          escalation_offered: false,
          confidence: 1,
          sources_used: [],
          suggested_follow_up: 'What can I help you with?',
          metadata: {
            query_type: 'greeting',
            conversation_turn: 0,
            knowledge_base_search_performed: false
          }
        }
      }
      setMessages([welcomeMessage])
      setConversationState(prev => ({
        ...prev,
        messages: [welcomeMessage],
        conversationTurn: 1
      }))
    }
  }, [isOpen])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      type: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setConversationState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage]
    }))
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: '690390e4de7c6b951ae04667',
          session_id: conversationState.sessionId,
          context: messages.map(m => ({
            type: m.type,
            content: m.content
          }))
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        const agentMessage: Message = {
          id: `msg_${Date.now()}`,
          type: 'agent',
          content: data.response?.response || data.response || 'Unable to process response',
          timestamp: new Date(),
          agentData: data.response
        }

        setMessages(prev => [...prev, agentMessage])
        setConversationState(prev => ({
          ...prev,
          messages: [...prev.messages, agentMessage],
          conversationTurn: prev.conversationTurn + 1,
          isResolved: data.response?.resolved || false
        }))
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: `msg_${Date.now()}`,
        type: 'agent',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateTicket = () => {
    const ticketMessage: Message = {
      id: `msg_${Date.now()}`,
      type: 'agent',
      content: 'I\'ve created a support ticket for you. Our team will reach out within 24 hours. Your ticket ID is: TKT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      timestamp: new Date()
    }
    setMessages(prev => [...prev, ticketMessage])
    setConversationState(prev => ({ ...prev, isResolved: true }))
  }

  const handleTalkToHuman = () => {
    const humanMessage: Message = {
      id: `msg_${Date.now()}`,
      type: 'agent',
      content: 'Connecting you to a human agent. Please wait...',
      timestamp: new Date()
    }
    setMessages(prev => [...prev, humanMessage])
  }

  const handleNewConversation = () => {
    setMessages([
      {
        id: `msg_${Date.now()}`,
        type: 'agent',
        content: 'Hello! Welcome to Customer Support. How can I help you today?',
        timestamp: new Date(),
        agentData: {
          response: 'Hello! Welcome to Customer Support. How can I help you today?',
          resolved: false,
          escalation_offered: false,
          confidence: 1,
          sources_used: [],
          suggested_follow_up: 'What can I help you with?',
          metadata: {
            query_type: 'greeting',
            conversation_turn: 0,
            knowledge_base_search_performed: false
          }
        }
      }
    ])
    setConversationState({
      messages: [],
      isResolved: false,
      conversationTurn: 1,
      sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    })
  }

  const lastAgentMessage = messages.filter(m => m.type === 'agent').slice(-1)[0]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Customer Support</h1>
          <p className="text-gray-600">Get instant answers powered by AI</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Card className="p-8 bg-white shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">How it works</h2>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 mt-0.5 text-blue-600 flex-shrink-0" />
                <span>Click the chat button to open the support widget</span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 mt-0.5 text-blue-600 flex-shrink-0" />
                <span>Ask your question in natural language</span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 mt-0.5 text-blue-600 flex-shrink-0" />
                <span>Get instant answers from our AI agent</span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 mt-0.5 text-blue-600 flex-shrink-0" />
                <span>Escalate to a human if needed</span>
              </li>
            </ul>
          </Card>

          <Card className="p-8 bg-white shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Features</h2>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 mt-0.5 text-indigo-600 flex-shrink-0" />
                <span>24/7 instant support</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 mt-0.5 text-indigo-600 flex-shrink-0" />
                <span>Smart conversation memory</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 mt-0.5 text-indigo-600 flex-shrink-0" />
                <span>Confidence scores for transparency</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 mt-0.5 text-indigo-600 flex-shrink-0" />
                <span>Seamless escalation to human agents</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Chat Widget */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 transform hover:scale-110 z-40"
          aria-label="Open chat"
        >
          <MessageCircle className="w-8 h-8" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-full md:w-96 bg-white rounded-lg shadow-2xl flex flex-col h-screen md:h-auto md:max-h-96 md:min-h-96 md:max-w-96 z-50 md:border border-gray-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Support Agent</h3>
                <p className="text-xs text-blue-100">Online</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-blue-700 p-2 rounded-full transition"
              aria-label="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div
            ref={scrollAreaRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
          >
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white rounded-lg rounded-tr-none'
                      : 'bg-gray-200 text-gray-900 rounded-lg rounded-tl-none'
                  } p-3`}
                >
                  <p className="text-sm break-words">{message.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.type === 'user'
                        ? 'text-blue-100'
                        : 'text-gray-600'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>

                  {message.agentData && message.type === 'agent' && (
                    <div className="mt-2 pt-2 border-t border-gray-400 space-y-1">
                      <p className="text-xs font-semibold">Confidence: {(message.agentData.confidence * 100).toFixed(0)}%</p>
                      {message.agentData.sources_used.length > 0 && (
                        <p className="text-xs">Sources: {message.agentData.sources_used.join(', ')}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-200 text-gray-900 rounded-lg rounded-tl-none p-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Escalation Options */}
          {lastAgentMessage?.agentData?.escalation_offered && !conversationState.isResolved && (
            <div className="border-t border-gray-200 p-3 space-y-2 bg-white">
              <p className="text-xs text-gray-600 mb-2">Would you like to escalate?</p>
              <div className="flex gap-2">
                <Button
                  onClick={handleCreateTicket}
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                >
                  Create Ticket
                </Button>
                <Button
                  onClick={handleTalkToHuman}
                  size="sm"
                  className="flex-1 text-xs bg-blue-600 hover:bg-blue-700"
                >
                  Talk to Human
                </Button>
              </div>
            </div>
          )}

          {/* Input Area */}
          <form
            onSubmit={handleSendMessage}
            className="border-t border-gray-200 p-4 bg-white rounded-b-lg flex gap-2"
          >
            <Input
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading || conversationState.isResolved}
              className="flex-1 text-sm"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim() || conversationState.isResolved}
              className="bg-blue-600 hover:bg-blue-700"
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>

          {/* New Conversation Button */}
          {conversationState.isResolved && (
            <div className="border-t border-gray-200 p-3 bg-white rounded-b-lg">
              <Button
                onClick={handleNewConversation}
                variant="outline"
                size="sm"
                className="w-full text-xs"
              >
                <Plus className="w-4 h-4 mr-2" />
                Start New Conversation
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
